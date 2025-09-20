import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { colleges, iits, nits, govtColleges, pvtColleges, internationalColleges } from '../data/colleges';
import Card, { CardContent, CardHeader, CardFooter } from '../components/ui/Card';
import Input from '../components/ui/Input';
import { College } from '../types';

// Levenshtein distance function for fuzzy search
const levenshteinDistance = (a: string, b: string): number => {
    if (a.length === 0) return b.length;
    if (b.length === 0) return a.length;
    const matrix = Array(a.length + 1).fill(null).map(() => Array(b.length + 1).fill(null));
    for (let i = 0; i <= b.length; i++) { matrix[0][i] = i; }
    for (let j = 0; j <= a.length; j++) { matrix[j][0] = j; }
    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,      // Deletion
                matrix[i][j - 1] + 1,      // Insertion
                matrix[i - 1][j - 1] + cost // Substitution
            );
        }
    }
    return matrix[a.length][b.length];
};

type CollegeCategory = 'All' | 'IIT' | 'NIT' | 'Govt' | 'Pvt' | 'International';

const CollegeExplorerPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState<CollegeCategory>('All');

    const CollegeCard: React.FC<{ college: College }> = ({ college }) => (
        // Fix: Refactored to use onClick on Card directly and combined classNames.
        <Card onClick={() => navigate(`/college-detail/${college.id}`)} className="cursor-pointer group hover:border-primary/80 border-gray-200 dark:border-white/10 hover:-translate-y-1 transition-all duration-300 h-full flex flex-col overflow-hidden">
            <div className="overflow-hidden">
                <img src={college.image_url} alt={`Image of ${college.name}`} className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300" />
            </div>
            <CardHeader>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white truncate">{college.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{college.location}</p>
            </CardHeader>
            <CardContent className="flex-grow">
                <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-2">{college.description}</p>
                {college.entrance_exams && college.entrance_exams.length > 0 && (
                    <div className="mt-4">
                        <h4 className="text-xs font-bold uppercase text-gray-500 dark:text-gray-500">Entrance Exams</h4>
                        <div className="flex flex-wrap gap-1 mt-1">
                            {college.entrance_exams.map(exam => (
                                <span key={exam} className="bg-red-500/20 text-red-300 text-xs font-medium px-2 py-0.5 rounded-full">{exam}</span>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <div className="flex flex-wrap gap-2">
                    {college.relevant_programs.slice(0, 2).map(program => (
                        <span key={program} className="bg-primary-500/20 text-primary-300 text-xs font-medium px-2 py-1 rounded-full">{program}</span>
                    ))}
                    {college.relevant_programs.length > 2 && (
                        <span className="bg-gray-200 dark:bg-gray-700/50 text-gray-700 dark:text-gray-300 text-xs font-medium px-2 py-1 rounded-full">+{college.relevant_programs.length - 2} more</span>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
    

    const filteredColleges = useMemo(() => {
        const getCollegesByCategory = () => {
            switch (filterCategory) {
                case 'IIT': return iits;
                case 'NIT': return nits;
                case 'Govt': return govtColleges;
                case 'Pvt': return pvtColleges;
                case 'International': return internationalColleges;
                default: return colleges; // 'All'
            }
        };

        let collegesToFilter = getCollegesByCategory();
        const lowercasedSearchTerm = searchTerm.toLowerCase().trim();

        if (!lowercasedSearchTerm) return collegesToFilter;

        const searchWords = lowercasedSearchTerm.split(/\s+/).filter(Boolean);

        return collegesToFilter.filter(college => {
            const collegeText = [
                college.name,
                college.location,
                college.description,
                college.country,
                ...(college.entrance_exams || []),
                ...college.relevant_programs
            ].join(' ').toLowerCase();
            
            if (collegeText.includes(lowercasedSearchTerm)) {
                return true;
            }

            const collegeWords = [...new Set(collegeText.split(/\s+/).filter(Boolean))];

            return searchWords.every(searchWord => {
                return collegeWords.some(collegeWord => {
                    const distance = levenshteinDistance(searchWord, collegeWord);
                    const threshold = searchWord.length < 5 ? 1 : 2;
                    return distance <= threshold || collegeWord.startsWith(searchWord);
                });
            });
        });
    }, [searchTerm, filterCategory]);

    const categories: { name: CollegeCategory, label: string }[] = [
        { name: 'All', label: 'All' },
        { name: 'IIT', label: 'IITs' },
        { name: 'NIT', label: 'NITs' },
        { name: 'Govt', label: 'Other Govt.' },
        { name: 'Pvt', label: 'Private' },
        { name: 'International', label: 'International' },
    ];
    
    return (
        <div className="animate-fade-in-up space-y-8">
            <div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white">College Explorer</h1>
                <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Search and filter through renowned national and international colleges.</p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4">
                <Input 
                    type="text"
                    placeholder="Search by name, location, or program..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-grow"
                />
            </div>

            <div className="flex-shrink-0 bg-gray-200/50 dark:bg-gray-800/50 p-1 rounded-lg flex items-center flex-wrap">
                {categories.map(cat => (
                     <button 
                        key={cat.name}
                        onClick={() => setFilterCategory(cat.name)}
                        className={`flex-1 sm:flex-auto px-4 py-2 text-sm font-semibold rounded-md transition-colors ${filterCategory === cat.name ? 'bg-primary/80 backdrop-blur-sm text-white ring-1 ring-glow-primary' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-300/50 dark:hover:bg-glow'}`}
                    >
                        {cat.label}
                    </button>
                ))}
            </div>

            {filteredColleges.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredColleges.map((college, index) => (
                         <div key={college.id} className="animate-stagger-in" style={{animationDelay: `${index * 50}ms`}}>
                            <CollegeCard college={college} />
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
                     <h3 className="text-xl font-semibold text-gray-900 dark:text-white">No colleges found</h3>
                     <p className="text-gray-500 dark:text-gray-400 mt-2">Try adjusting your search or filter settings.</p>
                </div>
            )}
        </div>
    );
};

export default CollegeExplorerPage;