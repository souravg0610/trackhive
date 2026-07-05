import { RequestUser } from '../common/dto/request-user.dto';
import { JwtService } from '@nestjs/jwt';
export interface JwtPayload {
    sub: string;
    email: string;
    companyId: string;
    role: string;
    name: string;
}
export declare class AuthService {
    private jwtService;
    private readonly logger;
    constructor(jwtService: JwtService);
    signUp(dto: {
        email: string;
        password: string;
        fullName: string;
        companyName: string;
        phone: string;
        industry?: string;
        companySize?: string;
        address?: string;
    }): Promise<{
        token: string;
        user: JwtPayload;
        companyId: `${string}-${string}-${string}-${string}-${string}`;
    }>;
    signIn(email: string, password: string): Promise<{
        token: string;
        refreshToken: string;
        user: JwtPayload;
    }>;
    refreshToken(oldToken: string): Promise<{
        token: string;
    }>;
    inviteEmployee(companyId: string, employeeEmail: string, employeeName: string, role: string): Promise<{
        success: boolean;
        tempPassword: string;
        message: string;
    }>;
    validatePayload(payload: JwtPayload): Promise<RequestUser>;
}
