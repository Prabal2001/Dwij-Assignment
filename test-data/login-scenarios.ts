import { users, type User } from './users';

export const LoginError = {
    LockedOut: 'Epic sadface: Sorry, this user has been locked out.',
    InvalidCredentials: 'Epic sadface: Username and password do not match any user in this service',
} as const;

type LoginScenario = { title: string; user: User } & (
    | { outcome: 'success' }
    | { outcome: 'error'; errorMessage: string }
);

export const loginScenarios: LoginScenario[] = [
    {
        title: 'standard user reaches the product list',
        user: users.standard,
        outcome: 'success',
    },
    {
        title: 'locked out user sees the locked-out error',
        user: users.lockedOut,
        outcome: 'error',
        errorMessage: LoginError.LockedOut,
    },
    {
        title: 'wrong password sees the invalid-credentials error',
        user: { ...users.standard, password: 'wrong_password' },
        outcome: 'error',
        errorMessage: LoginError.InvalidCredentials,
    },
];