import { RequestUser } from '../common/dto/request-user.dto';
import { Injectable, UnauthorizedException, ConflictException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { getAnonClient, getAdminClient } from '../config/supabase.config';

export interface JwtPayload {
  sub: string;       // auth.users.id
  email: string;
  companyId: string;
  role: string;
  name: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(private jwtService: JwtService) {}

  // ── SIGN UP (new company onboarding) ──────────────────────────
  async signUp(dto: {
    email: string; password: string; fullName: string;
    companyName: string; phone: string; industry?: string;
    companySize?: string; address?: string;
  }) {
    const sb = getAdminClient();
    const emailLower = dto.email.toLowerCase().trim();

    // 1. Create auth user via Supabase Auth (Admin API — no email confirm needed)
    const { data: authData, error: authErr } = await sb.auth.admin.createUser({
      email: emailLower,
      password: dto.password,
      email_confirm: true,
      user_metadata: { full_name: dto.fullName },
    });
    if (authErr) throw new ConflictException(authErr.message);
    const authUserId = authData.user!.id;

    // 2. Create company
    const companyId = crypto.randomUUID();
    const { error: companyErr } = await sb.from('companies').insert({
      id: companyId,
      company_name: dto.companyName,
      email: emailLower,
      phone: dto.phone,
      industry: dto.industry || null,
      company_size: dto.companySize || null,
      address: dto.address || null,
      plan: 'free',
      status: 'active',
    });
    if (companyErr) throw new BadRequestException(companyErr.message);

    // 3. Create user record
    await sb.from('users').insert({
      id: authUserId, company_id: companyId,
      full_name: dto.fullName, email: emailLower,
      role: 'Super Administrator', status: 'active',
    });

    // 4. Create admin employee record
    const empId = 'EMP' + Date.now().toString(36).toUpperCase();
    await sb.from('employees').insert({
      id: empId, company_id: companyId,
      name: dto.fullName, role: 'Super Administrator',
      department: 'Operations', status: 'active',
      email: emailLower, phone: dto.phone,
      is_active: true, joining_date: new Date().toISOString().split('T')[0],
      created_by: dto.fullName,
    });

    // 5. Seed default org settings (role permissions)
    await sb.from('org_settings').insert({
      company_id: companyId,
      role_permissions: {
        'Super Administrator': ['dashboard','employees','tracking','attendance','shifts','payroll','leaves','visits','tasks','routes','geofence','reports','documents','notifications','settings'],
        'Manager':             ['dashboard','employees','tracking','attendance','shifts','payroll','leaves','visits','tasks','routes','geofence','reports','documents','notifications'],
        'Field Agent':         ['dashboard','tracking','attendance','leaves','visits','tasks','routes','notifications'],
        'Sales Executive':     ['dashboard','tracking','attendance','leaves','visits','tasks','routes','notifications'],
        'Logistics Rider':     ['dashboard','tracking','attendance','leaves','visits','tasks','routes','notifications'],
      },
      custom_roles: ['Super Administrator','Manager','Field Agent','Sales Executive','Logistics Rider'],
      custom_departments: ['Operations','Sales','Logistics','Customer Support','Human Resources'],
      custom_branches: ['HQ Office'],
    });

    // 6. Seed default leave types
    await sb.from('leave_types').insert([
      { company_id: companyId, type_name: 'Casual Leave',  code: 'CL', total_days: 12 },
      { company_id: companyId, type_name: 'Sick Leave',    code: 'SL', total_days: 8  },
      { company_id: companyId, type_name: 'Earned Leave',  code: 'EL', total_days: 18 },
      { company_id: companyId, type_name: 'Comp Off',      code: 'CO', total_days: 6  },
    ]);

    // 7. Seed subscription
    await sb.from('subscriptions').insert({
      company_id: companyId, plan: 'free', max_employees: 10,
      expires_at: new Date(Date.now() + 30 * 86400000).toISOString(),
    });

    const payload: JwtPayload = { sub: authUserId, email: emailLower, companyId, role: 'Super Administrator', name: dto.fullName };
    return { token: this.jwtService.sign(payload), user: payload, companyId };
  }

  // ── SIGN IN ───────────────────────────────────────────────────
  async signIn(email: string, password: string) {
    const sb = getAnonClient();
    const emailLower = email.toLowerCase().trim();

    const { data, error } = await sb.auth.signInWithPassword({ email: emailLower, password });
    if (error || !data.session) throw new UnauthorizedException(error?.message || 'Invalid credentials');

    const userId = data.user!.id;

    // Resolve company_id and role — check users, then employees
    let companyId = '';
    let fullName = emailLower.split('@')[0];
    let role = 'Field Agent';

    const { data: u } = await sb.from('users').select('company_id, full_name, role').eq('id', userId).maybeSingle();
    if (u?.company_id) {
      companyId = u.company_id as string;
      fullName = (u.full_name as string) || fullName;
      role = (u.role as string) || role;
    } else {
      const { data: emp } = await sb.from('employees').select('company_id, name, role').ilike('email', emailLower).maybeSingle();
      if (emp?.company_id) {
        companyId = emp.company_id as string;
        fullName = (emp.name as string) || fullName;
        role = (emp.role as string) || role;
        // Backfill users row
        await getAdminClient().from('users').upsert({ id: userId, company_id: companyId, full_name: fullName, email: emailLower, role, status: 'active' });
      }
    }

    if (!companyId) throw new UnauthorizedException('No company linked. Contact your administrator.');

    // Always fetch fresh role from users table — never trust stale role from old JWT
    const { data: freshUser } = await getAdminClient()
      .from('users').select('role, full_name').eq('id', userId).maybeSingle();
    if (freshUser?.role) role = freshUser.role as string;
    if (freshUser?.full_name) fullName = (freshUser.full_name as string) || fullName;

    await getAdminClient().from('users').update({ last_login_at: new Date().toISOString() }).eq('id', userId);

    const payload: JwtPayload = { sub: userId, email: emailLower, companyId, role, name: fullName };
    const token = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' });

    return { token, refreshToken, user: payload };
  }

  // ── REFRESH TOKEN ─────────────────────────────────────────────
  async refreshToken(oldToken: string) {
    try {
      const decoded = this.jwtService.verify<JwtPayload>(oldToken, { ignoreExpiration: true });
      const payload: JwtPayload = { sub: decoded.sub, email: decoded.email, companyId: decoded.companyId, role: decoded.role, name: decoded.name };
      return { token: this.jwtService.sign(payload) };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  // ── INVITE EMPLOYEE ───────────────────────────────────────────
  async inviteEmployee(companyId: string, employeeEmail: string, employeeName: string, role: string) {
    const sb = getAdminClient();
    const arr = new Uint8Array(12);
    crypto.getRandomValues(arr);
    const tempPassword = Array.from(arr, b => b.toString(36)).join('').slice(0, 10) + '!A1';

    const { data: authData, error } = await sb.auth.admin.createUser({
      email: employeeEmail.toLowerCase(),
      password: tempPassword,
      email_confirm: true,
      user_metadata: { full_name: employeeName },
    });

    if (error && !error.message.includes('already been registered')) {
      throw new BadRequestException(error.message);
    }

    if (authData?.user?.id) {
      await sb.from('users').upsert({
        id: authData.user.id, company_id: companyId,
        full_name: employeeName, email: employeeEmail.toLowerCase(),
        role, status: 'active',
      });
    }

    return { success: true, tempPassword, message: `Account created for ${employeeName}` };
  }

  // ── VALIDATE JWT PAYLOAD (used by JwtStrategy) ────────────────
  async validatePayload(payload: JwtPayload): Promise<RequestUser> {
    return { userId: payload.sub, email: payload.email, companyId: payload.companyId, role: payload.role, name: payload.name };
  }
}
