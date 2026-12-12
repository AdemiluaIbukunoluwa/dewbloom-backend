import User from '../models/user.model.js';

export class UserServiceError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.name = "UserServiceError";
        this.statusCode = statusCode;
    }
}

export const createUser = async (userData) => {
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
        throw new UserServiceError("User with this email already exists", 409);
    }

    const user = new User(userData);
    await user.save();
    return user;
};

export const getUserById = async (userId) => {
    return User.findById(userId).select('-password');
};


export const getUserByEmail = async (email) => {
    return User.findOne({ email }).select('-password');
};

export const updateUser = async (userId, updateData) => {
    return User.findByIdAndUpdate(userId, updateData, { new: true, runValidators: true });
};

export const deleteUser = async (userId) => {
    return User.findByIdAndDelete(userId);
};



export const authenticateUser = async (payload) => {
    const { email, password } = payload;
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
        throw new UserServiceError("Invalid email or password", 401);
    }
    return user;
};