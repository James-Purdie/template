import { ITestContext } from '../core/interfaces/IFixture';
import { BaseFixture, FixtureType } from '../core/implementations/BaseFixture';

/**
 * User data fixture interface
 */
export interface UserData {
  id: string;
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
}

/**
 * User data fixture configuration
 */
export interface UserDataFixtureConfig {
  role?: string;
  isActive?: boolean;
  generateUniqueEmail?: boolean;
  passwordComplexity?: 'simple' | 'medium' | 'strong';
}

/**
 * User data fixture implementation
 * Demonstrates extending BaseFixture with specific data setup
 */
export class UserDataFixture extends BaseFixture<UserData> {
  public readonly id = 'user-data-fixture';
  public readonly name = 'User Data Fixture';
  public readonly type = FixtureType.DATA;

  private config: UserDataFixtureConfig;

  constructor(config: UserDataFixtureConfig = {}) {
    super();
    this.config = {
      role: 'user',
      isActive: true,
      generateUniqueEmail: true,
      passwordComplexity: 'medium',
      ...config
    };
  }

  /**
   * Check if fixture is available
   */
  public async isAvailable(context: ITestContext): Promise<boolean> {
    // This fixture is always available as it generates data locally
    return true;
  }

  /**
   * Perform the actual setup
   */
  protected async performSetup(context: ITestContext): Promise<UserData> {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substr(2, 9);
    
    const userData: UserData = {
      id: `user_${timestamp}_${randomId}`,
      username: this.generateUsername(),
      email: this.generateEmail(),
      password: this.generatePassword(),
      firstName: this.generateFirstName(),
      lastName: this.generateLastName(),
      role: this.config.role!,
      isActive: this.config.isActive!,
      createdAt: new Date()
    };

    this.logFixture('User data generated', { 
      username: userData.username, 
      email: userData.email,
      role: userData.role 
    });

    return userData;
  }

  /**
   * Perform the actual teardown
   */
  protected async performTeardown(context: ITestContext, data: UserData): Promise<void> {
    // In a real implementation, you might clean up the user from the database
    this.logFixture('User data cleanup completed', { 
      username: data.username,
      id: data.id 
    });
  }

  /**
   * Generate unique username
   */
  private generateUsername(): string {
    const adjectives = ['happy', 'clever', 'brave', 'wise', 'swift', 'bright', 'calm', 'eager'];
    const nouns = ['tiger', 'eagle', 'dolphin', 'phoenix', 'wolf', 'bear', 'lion', 'hawk'];
    const randomNum = Math.floor(Math.random() * 1000);
    
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    
    return `${adjective}_${noun}_${randomNum}`;
  }

  /**
   * Generate unique email
   */
  private generateEmail(): string {
    const timestamp = Date.now();
    const randomId = Math.random().toString(36).substr(2, 6);
    
    if (this.config.generateUniqueEmail) {
      return `test.user.${timestamp}.${randomId}@example.com`;
    }
    
    return `test.user.${randomId}@example.com`;
  }

  /**
   * Generate password based on complexity
   */
  private generatePassword(): string {
    const simple = 'password123';
    const medium = 'TestPass123!';
    const strong = 'Str0ngP@ssw0rd!2024';
    
    switch (this.config.passwordComplexity) {
      case 'simple':
        return simple;
      case 'strong':
        return strong;
      case 'medium':
      default:
        return medium;
    }
  }

  /**
   * Generate first name
   */
  private generateFirstName(): string {
    const names = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa'];
    return names[Math.floor(Math.random() * names.length)];
  }

  /**
   * Generate last name
   */
  private generateLastName(): string {
    const names = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis'];
    return names[Math.floor(Math.random() * names.length)];
  }

  /**
   * Get fixture lifecycle configuration
   */
  protected getLifecycle() {
    return {
      scope: 'test',
      autoCleanup: true,
      cleanupOrder: 1
    };
  }

  /**
   * Clone fixture with new configuration
   */
  public withConfig(config: Partial<UserDataFixtureConfig>): UserDataFixture {
    return new UserDataFixture({ ...this.config, ...config });
  }

  /**
   * Create admin user fixture
   */
  public static createAdmin(): UserDataFixture {
    return new UserDataFixture({ role: 'admin' });
  }

  /**
   * Create inactive user fixture
   */
  public static createInactive(): UserDataFixture {
    return new UserDataFixture({ isActive: false });
  }

  /**
   * Create fixture with strong password
   */
  public static createWithStrongPassword(): UserDataFixture {
    return new UserDataFixture({ passwordComplexity: 'strong' });
  }
}
