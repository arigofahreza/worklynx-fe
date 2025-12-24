import { apiClient } from './api';

export interface User {
  id: number;
  email: string;
  name: string;
  username?: string;
  avatar_url?: string;
  google_id?: string;
  role?: string;
  is_active?: boolean;
}

export interface CreateUserData {
  name: string;
  email: string;
  avatar_url?: string;
  google_id?: string;
}

/**
 * Check if user exists by email
 */
export async function checkUserExists(email: string): Promise<User | null> {
  try {
    // Backend API uses trailing slash and returns paginated results
    const response = await apiClient.get(`/users/?email=${email}`);
    
    // Handle both paginated response {items: [...]} or direct array
    const users = response.data?.items || response.data;
    
    if (users && Array.isArray(users) && users.length > 0) {
      return users[0];
    }
    
    return null;
  } catch (error) {
    console.error('Error checking user:', error);
    return null;
  }
}

/**
 * Create new user
 */
export async function createUser(userData: CreateUserData): Promise<User | null> {
  try {
    // Backend API uses trailing slash
    const response = await apiClient.post('/users/', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    return null;
  }
}

/**
 * Get or create user (auto-register)
 */
export async function getOrCreateUser(userData: CreateUserData): Promise<User | null> {
  try {
    // Check if user already exists
    const existingUser = await checkUserExists(userData.email);
    
    if (existingUser) {
      return existingUser;
    }
    
    // Create new user if not exists
    const newUser = await createUser(userData);
    return newUser;
  } catch (error) {
    console.error('Error in getOrCreateUser:', error);
    return null;
  }
}

/**
 * Update user by ID
 */
export async function updateUser(userId: number, data: Partial<User>): Promise<User | null> {
  try {
    const response = await apiClient.put(`/users/${userId}/`, data);
    return response.data;
  } catch (error) {
    console.error('Error updating user:', error);
    return null;
  }
}

/**
 * Get user by ID
 */
export async function getUserById(userId: number): Promise<User | null> {
  try {
    const response = await apiClient.get(`/users/${userId}/`);
    return response.data;
  } catch (error) {
    console.error('Error getting user:', error);
    return null;
  }
}
