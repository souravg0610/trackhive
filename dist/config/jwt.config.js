"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtConfig = void 0;
const jwtConfig = () => {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error('JWT_SECRET env var is missing or too short (minimum 32 characters). ' +
            'Add it to your .env file: JWT_SECRET=your-secret-here');
    }
    return {
        secret,
        signOptions: { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    };
};
exports.jwtConfig = jwtConfig;
//# sourceMappingURL=jwt.config.js.map