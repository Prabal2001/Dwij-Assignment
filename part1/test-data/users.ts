export const users = {
    standard: { username: 'standard_user', password: 'secret_sauce' },
    lockedOut: { username: 'locked_out_user', password: 'secret_sauce' },
    performanceGlitch: { username: 'performance_glitch_user', password: 'secret_sauce' },
};

type LoginScenario = {
    title: string;
    username: string;
    password: string;
    expectedError?: string; // no error means login should succeed
};

export const loginScenarios: LoginScenario[] = [
    {
        title: 'standard user reaches the product list',
        ...users.standard,
    },
    {
        title: 'locked out user sees the locked-out error',
        ...users.lockedOut,
        expectedError: 'Epic sadface: Sorry, this user has been locked out.',
    },
    {
        title: 'wrong password sees the invalid-credentials error',
        ...users.standard,
        password: 'wrong_password',
        expectedError: 'Epic sadface: Username and password do not match any user in this service',
    },
];
export const customer = {
    firstName: 'Test',
    lastName: 'User',
    postalCode: '12345',
};