// Industry labels for employer registration
export const INDUSTRY_OPTIONS = [
  { code: 'agriculture', label: 'Agriculture' },
  { code: 'automotive', label: 'Automotive' },
  { code: 'biotech', label: 'Biotechnology' },
  { code: 'construction', label: 'Construction' },
  { code: 'cybersecurity', label: 'Cybersecurity' },
  { code: 'data', label: 'Data Analytics' },
  { code: 'design', label: 'Design' },
  { code: 'education', label: 'Education' },
  { code: 'energy', label: 'Energy' },
  { code: 'environmental', label: 'Environmental' },
  { code: 'fashion', label: 'Fashion' },
  { code: 'finance', label: 'Finance' },
  { code: 'healthcare', label: 'Healthcare' },
  { code: 'hospitality', label: 'Hospitality' },
  { code: 'ind_001', label: 'Information Technology' },
  { code: 'ind_007', label: 'Education' },
  { code: 'ind_008', label: 'Automotive' },
  { code: 'ind_009', label: 'Agriculture' },
  { code: 'ind_010', label: 'Finance' },
  { code: 'ind_011', label: 'Telecom' },
  { code: 'ind_012', label: 'Retail and Sales' },
  { code: 'ind_013', label: 'Legal Services' },
  { code: 'legal', label: 'Legal' },
  { code: 'logistics', label: 'Logistics' },
  { code: 'manufacturing', label: 'Manufacturing' },
  { code: 'media', label: 'Media' },
  { code: 'retail', label: 'Retail' },
  { code: 'tech', label: 'Technology' },
  { code: 'telecom', label: 'Telecommunications' },
  { code: 'travel', label: 'Travel' },
];

// Remove duplicates and sort alphabetically
export const UNIQUE_INDUSTRY_OPTIONS = INDUSTRY_OPTIONS
  .filter((item, index, self) => 
    index === self.findIndex(t => t.label === item.label)
  )
  .sort((a, b) => a.label.localeCompare(b.label));

// Get industry label by code
export const getIndustryLabel = (code) => {
  const industry = INDUSTRY_OPTIONS.find(item => item.code === code);
  return industry ? industry.label : code;
};

// Get industry code by label
export const getIndustryCode = (label) => {
  const industry = INDUSTRY_OPTIONS.find(item => item.label === label);
  return industry ? industry.code : label;
};
