// Job related types - Updated to match new API structure
export interface Job {
  id: string;
  title: string;
  description: string;
  published_at: string;
  expires_at: string;
  created_at: string;
  updated_at: string;
  company: Company;
  location: Location;
  employment_type: EmploymentType;
  salary: Salary;
  job_details: JobDetails;
  requirements: Requirements;
  contact_preferences: ContactPreferences;
  department: Department;
  education_requirement?: any;
}

export interface Company {
  id: string;
  name: string;
  logo_url?: string;
  industry_code: string;
  website?: string;
  description?: string;
  size: number;
  is_agency: boolean;
}

export interface Organization {
  id: number;
  name: string;
  description?: string;
  logo_url?: string;
  website?: string;
  industry?: string;
  size?: string;
  location?: Location;
}

export interface Location {
  id: number;
  city: string;
  state?: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
}

export interface EmploymentType {
  code: string;
  label: string;
}

export interface Salary {
  min: number;
  max: number;
  currency: string;
  type: number;
  detail?: string;
  incentive?: number;
  earning_potential?: number;
}

export interface JobDetails {
  work_mode: string;
  work_shift: string;
  experience_required: string;
  experience_level: string;
  openings: number;
  gender_preference?: string;
  work_days?: string;
  work_hours?: string;
  job_highlights?: string;
  application_mode?: string;
  is_part_time: boolean;
  is_flexible: boolean;
  has_incentives: boolean;
  location_type?: string;
  category: string;
  sub_category?: string;
  english_requirement?: string;
  type: string;
}

export interface Requirements {
  min_experience: number;
  max_experience: number;
  deposit_required?: number;
}

export interface ContactPreferences {
  call_allowed: boolean;
  whatsapp_allowed: boolean;
}

export interface Department {
  id: number;
  name: string;
}

export interface JobCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
}

export interface JobApplication {
  id: number;
  job: Job;
  user_id: number;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  cover_letter?: string;
  resume_url?: string;
  applied_at: string;
  updated_at: string;
}

export interface JobSearchFilters {
  location?: string;
  employment_type?: string;
  salary_min?: number;
  salary_max?: number;
  company?: string;
  category?: string;
  keywords?: string;
}

export interface JobSearchParams {
  query?: string;
  filters?: JobSearchFilters;
  page?: number;
  limit?: number;
  sort?: 'relevance' | 'date' | 'salary';
  order?: 'asc' | 'desc';
}

export interface JobSearchResponse {
  jobs: Job[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
  filters?: {
    locations: string[];
    employment_types: EmploymentType[];
    categories: JobCategory[];
    salary_ranges: Array<{
      min: number;
      max: number;
      label: string;
    }>;
  };
}

export interface JobState {
  jobs: Job[];
  currentJob: Job | null;
  searchResults: Job[];
  applications: JobApplication[];
  favorites: Job[];
  loading: boolean;
  error: string | null;
  searchLoading: boolean;
  searchError: string | null;
}
