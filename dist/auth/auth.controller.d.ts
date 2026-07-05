import { AuthService } from './auth.service';
import { RequestUser } from '../common/dto/request-user.dto';
declare class SignUpDto {
    email: string;
    password: string;
    fullName: string;
    companyName: string;
    phone: string;
    industry?: string;
    companySize?: string;
    address?: string;
}
declare class SignInDto {
    email: string;
    password: string;
}
declare class RefreshDto {
    refreshToken: string;
}
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    signUp(dto: SignUpDto): Promise<{
        token: string;
        user: import("./auth.service").JwtPayload;
        companyId: `${string}-${string}-${string}-${string}-${string}`;
    }>;
    signIn(dto: SignInDto): Promise<{
        token: string;
        refreshToken: string;
        user: import("./auth.service").JwtPayload;
    }>;
    refresh(dto: RefreshDto): Promise<{
        token: string;
    }>;
    me(user: RequestUser): RequestUser;
}
export {};
