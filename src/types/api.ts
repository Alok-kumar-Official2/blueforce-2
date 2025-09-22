// API related types
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  success: boolean;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiError {
  message: string;
  code: string;
  statusCode: number;
  details?: Record<string, any>;
}

export interface RequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
}

export interface ApiClient {
  get<T = any>(url: string, config?: RequestConfig): Promise<T>;
  post<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  put<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  patch<T = any>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  delete<T = any>(url: string, config?: RequestConfig): Promise<T>;
}

export interface CacheEntry<T = any> {
  data: T;
  timestamp: number;
  ttl: number;
}

export interface CacheManager {
  get<T = any>(key: string): Promise<T | null>;
  set<T = any>(key: string, data: T, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
}

// HTTP Status Codes
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}

// API Endpoint Types
export interface Endpoints {
  auth: {
    login: string;
    register: string;
    logout: string;
    refresh: string;
    profile: string;
    forgotPassword: string;
    resetPassword: string;
  };
  jobs: {
    list: string;
    search: string;
    details: (id: number) => string;
    apply: (id: number) => string;
    applications: string;
    favorites: string;
  };
  user: {
    profile: string;
    updateProfile: string;
    preferences: string;
    changePassword: string;
    deleteAccount: string;
  };
  organizations: {
    list: string;
    details: (id: number) => string;
    jobs: (id: number) => string;
  };
}

// Employer Profile Types - Updated to match API response structure
export interface EmployerProfile {
  id: string;
  tenant_id_fk?: string;
  name?: string;
  legal_name?: string;
  industry_code_fk?: string;
  size?: number;
  external_id?: string;
  is_agency?: boolean;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
  userRole?: string;
  userPermissions?: string[];
  
  companyInfo?: {
    contactPerson?: string;
    phoneNo?: string;
    email?: string;
    companyWebsite?: string;
    companyAddress?: string;
    city?: string;
    state?: string;
    country_code?: string;
    postal_code?: string;
    comapnyDescription?: string; // Note: keeping the typo as per API
    founded_year?: number | null;
    termsAndCondition?: boolean;
  };
  
  hired?: number;
  rating?: number;
  companyProfileViews?: number;
  candidateFollows?: number;
  
  documents?: {
    aadhar?: EmployerDocument | null;
    pan?: EmployerDocument | null;
    gst?: EmployerDocument | null;
    company_registration?: EmployerDocument | null;
    company_logo?: EmployerDocument | null;
  };
  
  statistics?: {
    jobs?: {
      total?: number;
      active?: number;
      jobApplications?: number;
    };
  };
  
  verification_status?: {
    documents_complete?: boolean;
    verified?: boolean;
    is_verified?: boolean;
  };
  
  settings?: {
    is_visible?: string;
    is_contact_visible?: boolean;
  };
}

export interface EmployerDocument {
  id?: string;
  storage_path?: string;
  status?: 'pending' | 'verified' | 'rejected';
  [key: string]: any; // For additional document-specific fields
}

// Employer Profile Update Payload
export interface EmployerProfileUpdatePayload {
  // Organization fields
  name?: string;
  legal_name?: string;
  industry_code_fk?: string;
  size?: number;
  is_agency?: boolean;
  website?: string;
  description?: string;
  founded_year?: number;
  
  // User fields  
  email?: string;
  phone?: string;
  contactPerson?: string;
  
  // Address fields
  line_1?: string;
  line_2?: string;
  city?: string; // Required if updating any address fields
  state?: string;
  country_code?: string;
  postal_code?: string;
  address?: string;
}

// Industry Code Type
export interface IndustryCode {
  id: string;
  name: string;
  description?: string;
}
