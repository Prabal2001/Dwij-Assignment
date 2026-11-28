import { env } from '../config/env';

export type User = {
    readonly username: string;
    readonly password: string;
};

export const users = {
    standard: { username: 'standard_user', password: env.password },
    lockedOut: { username: 'locked_out_user', password: env.password },
} as const satisfies Record<string, User>;