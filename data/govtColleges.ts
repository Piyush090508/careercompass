import { College } from '../types';

export const govtColleges: College[] = [
  {
    id: 'du',
    name: 'University of Delhi',
    location: 'New Delhi, Delhi',
    country: 'India',
    description: 'A premier university in India, known for its excellence in teaching and research. It has a collegiate system with numerous constituent colleges.',
    history: 'Established in 1922, the University of Delhi is one of India\'s largest and most prestigious universities. It has grown into a vast network of colleges and departments.',
    relevant_programs: ['B.Com (Hons)', 'Economics (Hons)', 'English (Hons)', 'Political Science (Hons)'],
    website: 'https://www.du.ac.in/',
    image_url: 'https://images.collegedunia.com/public/college_data/images/campusimage/14417062831.jpg',
    ranking: 'NIRF #11 (Universities)',
    entrance_exams: ['CUET'],
    fees: { tuition_per_semester: 15000, hostel_per_year: 60000 },
    placement_record: {
        average_package: '8.0 LPA',
        highest_package: '48.9 LPA',
        placement_rate: 75,
        top_recruiters: ['Deloitte', 'EY', 'KPMG', 'Accenture', 'J.P. Morgan'],
        summary: 'Placements vary widely across colleges. Top colleges like SRCC, St. Stephen\'s, and LSR have excellent placements, especially in commerce, economics, and consulting roles.'
    },
    admission_process: 'Admissions for most undergraduate courses are now done through the Common University Entrance Test (CUET) scores, followed by a centralized counseling process.',
    campus_life: 'DU has a very vibrant and politically active campus life, especially in the North Campus. College fests, student elections, and societies are a major part of the experience.',
    notable_alumni: [
        { name: 'Shah Rukh Khan', achievement: 'Actor' },
        { name: 'Amitabh Bachchan', achievement: 'Actor' },
        { name: 'Aung San Suu Kyi', achievement: 'Nobel Peace Prize Laureate' }
    ],
    pros: ['High-quality education at a very low cost', 'Strong brand value and alumni network', 'Exposure to diverse cultures and ideas'],
    cons: ['Huge student population can be overwhelming', 'Bureaucracy and administrative delays are common', 'Quality of education can vary significantly between colleges']
  },
  {
    id: 'jnu',
    name: 'Jawaharlal Nehru University',
    location: 'New Delhi, Delhi',
    country: 'India',
    description: 'JNU is a world-renowned public central university, primarily focused on research and postgraduate studies in social sciences and applied sciences.',
    history: 'Established in 1969, JNU has distinguished itself through its focus on research, inclusive education, and its vibrant and often intense political campus life.',
    relevant_programs: ['International Relations', 'Linguistics', 'Sociology', 'Biotechnology'],
    website: 'https://www.jnu.ac.in/',
    image_url: 'https://images.indianexpress.com/2020/06/jnu-1200-1.jpg',
    ranking: 'NIRF #2 (Universities)',
    entrance_exams: ['CUET (PG)', 'JNUEE'],
    fees: { tuition_per_semester: 1000, hostel_per_year: 5000 },
     placement_record: {
        average_package: '7.95 LPA',
        highest_package: '33.0 LPA',
        placement_rate: 65,
        top_recruiters: ['Government Ministries', 'Think Tanks', 'Accenture', 'Samsung R&D', 'HP'],
        summary: 'JNU is not primarily a placement-focused university. Most students pursue academia, research, or civil services. Placements are decent for language and tech courses.'
    },
    admission_process: 'Admissions are through entrance examinations conducted by the NTA. The process is highly competitive, especially for social science and language programs.',
    campus_life: 'JNU is famous for its politically charged atmosphere, debates, and intellectual discussions at \'dhabas\'. It has a highly inclusive and diverse student body.',
    notable_alumni: [
        { name: 'Abhijit Banerjee', achievement: 'Nobel Laureate in Economics' },
        { name: 'Nirmala Sitharaman', achievement: 'Finance Minister of India' }
    ],
    pros: ['Extremely affordable education and accommodation', 'Top-tier faculty for social sciences and humanities', 'Intellectually stimulating environment'],
    cons: ['Overly politicized environment can be distracting', 'Limited focus on undergraduate and professional courses', 'Infrastructure is old and needs upgrades']
  },
  {
    id: 'bhu',
    name: 'Banaras Hindu University',
    location: 'Varanasi, Uttar Pradesh',
    country: 'India',
    description: 'Established by Madan Mohan Malaviya, BHU is one of the largest residential universities in Asia. It has a vast campus and offers a wide range of courses.',
    history: 'Founded in 1916, BHU played a significant role in the Indian independence movement. It was established to promote the study of Indian culture, arts, and sciences.',
    relevant_programs: ['Ayurveda', 'Sanskrit', 'Performing Arts', 'Agricultural Science'],
    website: 'https://www.bhu.ac.in/',
    image_url: 'https://www.bhu.ac.in/Site/Photos/1_20221206124535.jpeg',
    ranking: 'NIRF #5 (Universities)',
    entrance_exams: ['CUET', 'NEET (for MBBS)'],
    fees: { tuition_per_semester: 10000, hostel_per_year: 8000 },
    placement_record: {
        average_package: '8.2 LPA',
        highest_package: '1.2 CR (IIT-BHU)',
        placement_rate: 70,
        top_recruiters: ['Infosys', 'Wipro', 'ICICI Bank', 'TCS', 'Adani Group'],
        summary: 'Placements are strong for professional courses like engineering (IIT-BHU) and MBA (FMS-BHU). For general courses, the focus is more on academic pursuits.'
    },
    admission_process: 'Admissions to most courses are through CUET. The Institute of Medical Sciences admits through NEET, and IIT-BHU through JEE Advanced.',
    campus_life: 'The campus is vast and self-contained, with a unique blend of modern and traditional Indian culture. It has its own temple, hospital, and airstrip.',
    notable_alumni: [
        { name: 'Harivansh Rai Bachchan', achievement: 'Poet and writer' },
        { name: 'Bhimsen Joshi', achievement: 'Hindustani classical vocalist' }
    ],
    pros: ['Huge variety of courses available', 'Very low fees and affordable living', 'Rich cultural and historical heritage'],
    cons: ['Large university, can be difficult to navigate administratively', 'Infrastructure in some departments is old', 'Location in a small city might not appeal to everyone']
  },
];
