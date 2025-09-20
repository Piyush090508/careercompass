import { College } from '../types';

export const internationalColleges: College[] = [
  {
    id: 'mit',
    name: 'Massachusetts Institute of Technology',
    location: 'Cambridge, Massachusetts',
    country: 'USA',
    description: 'MIT is a world leader in science and technology education and research. It is known for its rigorous curriculum, innovative culture, and groundbreaking research.',
    history: 'Founded in 1861, MIT has been at the forefront of scientific and technological advancements for over a century, producing numerous Nobel laureates and industry pioneers.',
    relevant_programs: ['Computer Science', 'Mechanical Engineering', 'Physics', 'Economics'],
    website: 'https://www.mit.edu/',
    image_url: 'https://d36avp6392tflx.cloudfront.net/wp-content/uploads/2021/03/MIT-Killian-Court-1400x785.jpg',
    ranking: 'QS World #1',
    entrance_exams: ['SAT/ACT (optional)', 'TOEFL/IELTS'],
    fees: { tuition_per_semester: 30000 * 83, hostel_per_year: 20000 * 83 }, // Approx conversion
    placement_record: {
        average_package: '$120,000',
        highest_package: '$300,000+',
        placement_rate: 95,
        top_recruiters: ['Google', 'Apple', 'NASA', 'McKinsey & Company', 'SpaceX'],
        summary: 'MIT graduates are among the most sought-after in the world, commanding high salaries in tech, finance, and research sectors.'
    },
    admission_process: 'Admission is extremely competitive and holistic, considering academic excellence, extracurricular activities, essays, and letters of recommendation. Standardized test scores are often optional but recommended.',
    campus_life: 'MIT has a unique, quirky, and intense culture. Students are known for their "hacks" (elaborate pranks), passion projects, and collaborative yet competitive environment.',
    notable_alumni: [
        { name: 'Buzz Aldrin', achievement: 'Apollo 11 Astronaut' },
        { name: 'Richard Feynman', achievement: 'Nobel Prize-winning Physicist' }
    ],
    pros: ['Unparalleled reputation in STEM fields', 'Access to cutting-edge research and facilities', 'Incredibly smart and driven peer group'],
    cons: ['Extremely high tuition fees', 'Infamously rigorous and stressful workload ("drinking from a firehose")', 'Highly competitive environment']
  },
  {
    id: 'stanford',
    name: 'Stanford University',
    location: 'Stanford, California',
    country: 'USA',
    description: 'Located in the heart of Silicon Valley, Stanford is renowned for its excellence in academics, research, and its close ties to the tech industry.',
    history: 'Founded in 1885 by Leland and Jane Stanford, the university has been a breeding ground for innovation and entrepreneurship, leading to the creation of companies like Google, HP, and Netflix.',
    relevant_programs: ['Computer Science', 'Business (GSB)', 'Human Biology', 'Symbolic Systems'],
    website: 'https://www.stanford.edu/',
    image_url: 'https://www.collegeconsensus.com/wp-content/uploads/2016/12/intro_about-800x532.jpg',
    ranking: 'QS World #3',
    entrance_exams: ['SAT/ACT (optional)', 'TOEFL/IELTS'],
    fees: { tuition_per_semester: 31000 * 83, hostel_per_year: 19000 * 83 },
    placement_record: {
        average_package: '$115,000',
        highest_package: '$280,000+',
        placement_rate: 94,
        top_recruiters: ['Google', 'Meta', 'Apple', 'Goldman Sachs', 'Nvidia'],
        summary: 'Stanford\'s proximity to Silicon Valley provides unparalleled opportunities for internships and placements in the tech industry. It is a top feeder school for major tech companies and startups.'
    },
    admission_process: 'The admission process is highly selective and holistic. It emphasizes academic achievements, personal essays that show intellectual vitality, and impactful extracurriculars.',
    campus_life: 'Stanford has a beautiful, sprawling campus with a relaxed, sunny California vibe. It offers a great balance between academics, athletics, and social life.',
    notable_alumni: [
        { name: 'Larry Page and Sergey Brin', achievement: 'Co-founders of Google' },
        { name: 'Reese Witherspoon', achievement: 'Actress' }
    ],
    pros: ['Strong entrepreneurial culture and ties to Silicon Valley', 'World-class faculty across multiple disciplines', 'Beautiful campus and great weather'],
    cons: ['Extremely competitive admissions', 'High cost of living in the Bay Area', 'Can sometimes feel like a bubble']
  },
  {
    id: 'harvard',
    name: 'Harvard University',
    location: 'Cambridge, Massachusetts',
    country: 'USA',
    description: 'The oldest institution of higher learning in the United States, Harvard is a prestigious Ivy League university known globally for its influence, wealth, and academic excellence.',
    history: 'Established in 1636, Harvard University has a rich history and has produced numerous U.S. presidents, Nobel laureates, and influential figures across various fields.',
    relevant_programs: ['Law (HLS)', 'Business (HBS)', 'Medicine (HMS)', 'Economics'],
    website: 'https://www.harvard.edu/',
    image_url: 'https://cdn.britannica.com/62/162062-050-2555A224/John-Harvard-Statue-University-Hall-Harvard-Yard.jpg',
    ranking: 'QS World #5',
    entrance_exams: ['SAT/ACT (optional)', 'TOEFL/IELTS'],
    fees: { tuition_per_semester: 29000 * 83, hostel_per_year: 22000 * 83 },
    placement_record: {
        average_package: '$110,000',
        highest_package: '$250,000+',
        placement_rate: 93,
        top_recruiters: ['Boston Consulting Group', 'Goldman Sachs', 'Google', 'US Government', 'J.P. Morgan'],
        summary: 'Harvard graduates are highly sought after in finance, consulting, law, and government. The Harvard brand opens doors globally.'
    },
    admission_process: 'The admissions process is extremely selective, focusing on academic brilliance, leadership potential, character, and extracurricular distinction. Financial aid is very generous.',
    campus_life: 'Harvard offers a classic Ivy League experience with historic buildings, a vast library system, and numerous student organizations. The academic environment is rigorous and intellectual.',
    notable_alumni: [
        { name: 'Barack Obama', achievement: '44th President of the United States' },
        { name: 'Mark Zuckerberg', achievement: 'Co-founder of Facebook' }
    ],
    pros: ['Incredible brand recognition and powerful alumni network', 'Generous financial aid program', 'Access to unparalleled academic resources'],
    cons: ['Highly competitive and sometimes elitist atmosphere', 'Large introductory classes', 'Cold winters in Cambridge']
  }
];
