type User = {
    username: string,
    password: string
}

export class UserFactory {
    static validUser: User = {
        username: 'standard_user',
        password: 'secret_sauce'
    }

    static problemUser: User = {
        username: 'problem_user',
        password: 'secret_sauce'
    }

    static emptyUser: User = {
        username: '',
        password: ''
    }
}