/** Shape of the site's content, built from content/portfolio.xlsx and content/images. */
export type ProjectImage = {
  src: string;
  /** Taken from the file name, e.g. "2-parts.jpg" -> "Parts". Empty for camera names. */
  caption: string;
};

export type Project = {
  slug: string;
  name: string;
  summary: string;
  description: string[];
  category: string;
  year: string;
  role: string;
  tools: string[];
  result: string;
  link: string;
  images: ProjectImage[];
};

export type Profile = {
  name: string;
  title: string;
  headline: string;
  about: string[];
  /** Short text shown beside your photo on the About page only. */
  blurb: string[];
  status: string;
  location: string;
  email: string;
  phone: string;
  links: { label: string; url: string }[];
  photo: string | null;
  resume: string | null;
};

export type Portfolio = {
  profile: Profile;
  projects: Project[];
  skills: { group: string; items: string[] }[];
  experience: { role: string; organisation: string; dates: string; details: string }[];
};
