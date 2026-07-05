import { RequestUser } from '../common/dto/request-user.dto';
import { Strategy } from 'passport-jwt';
import { AuthService, JwtPayload } from './auth.service';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private authService;
    constructor(authService: AuthService);
    validate(payload: JwtPayload): Promise<RequestUser>;
}
export {};
