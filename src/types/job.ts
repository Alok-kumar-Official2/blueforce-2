// Job related types
export interface Job {
  id: number;
  title: string;
  description: string;
  requirements?: string;
  benefits?: string;
  salary?: number;
  salary_range?: {
    min: number;
    max: number;
    currency: string;
  };
  organisation: Organization;
  location: Location;
  employment_type: EmploymentType;
  category?: JobCategory;
  status: 'active' | 'inactive' | 'draft' | 'expired';
  created_at: string;
  updated_at: string;
  expires_at?: string;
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
  id?: number;
  city: string;
  region: string;
  country?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface EmploymentType {
  id: number;
  label: string;
  value: 'full_time' | 'part_time' | 'contract' | 'freelance' | 'internship';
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
