import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { SubscriptionPlan } from '../types';
import Button from '../components/ui/Button';
import Card, { CardContent, CardHeader, CardFooter } from '../components/ui/Card';

const CheckIcon = () => <svg className="h-6 w-6 text-green-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>;

const plans = [
    {
        name: 'Free',
        price: '₹0',
        description: 'Get started and discover your top career match.',
        features: [
            'Personal & Aptitude Assessments',
            '1 AI-Generated Career Match',
            'Basic Career Roadmap',
            'Limited College Suggestions'
        ],
        style: {
            card: 'border-gray-300 dark:border-gray-700',
            button: 'secondary',
        }
    },
    {
        name: 'Pro',
        price: '₹750',
        price_period: '/month',
        description: 'Unlock your full report and chat with your AI counselor.',
        features: [
            'All features in Free, plus:',
            'All 5 Career Matches',
            'Personalized Learning Hub',
            'Unlimited AI Counselor Chat',
            'Full College Directory Access'
        ],
        isPopular: true,
        style: {
            card: 'border-pro transform scale-105 shadow-2xl shadow-pro/20',
            button: 'primary', // will be styled uniquely
        }
    },
    {
        name: 'Ultra',
        price: '₹1590',
        price_period: '/month',
        description: 'Master your interviews with our most advanced AI.',
        features: [
            'All features in Pro, plus:',
            'AI-Powered Mock Interviews',
            'Personalized Interview Feedback',
            'Priority AI Support'
        ],
        style: {
            card: 'border-gray-300 dark:border-gray-700',
            button: 'secondary',
        }
    }
];


const PricingPage: React.FC = () => {
    const { subscriptionPlan, setSubscriptionPlan } = useAppContext();
    const navigate = useNavigate();

    const handleSelectPlan = (plan: SubscriptionPlan) => {
        setSubscriptionPlan(plan);
        navigate('/dashboard');
    }

    return (
        <div className="container mx-auto">
            <div className="text-center animate-fade-in-up">
                <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white">Choose Your Plan</h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-500 dark:text-gray-400">
                    Unlock the perfect set of tools to guide your career journey.
                </p>
            </div>

            <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                {plans.map((plan) => (
                    <div key={plan.name} className="animate-stagger-in" style={{animationDelay: `${plans.indexOf(plan) * 100}ms`}}>
                    <Card className={`h-full flex flex-col relative ${plan.style.card}`}>
                        {plan.isPopular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-pro text-white px-4 py-1 rounded-full text-sm font-semibold">Most Popular</div>}
                        <CardHeader className="text-center">
                            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">{plan.name}</h2>
                            <p className="mt-2 text-gray-500 dark:text-gray-400">{plan.description}</p>
                            <div className="mt-6">
                                <span className="text-5xl font-extrabold text-gray-900 dark:text-white">{plan.price}</span>
                                {plan.price_period && <span className="text-lg font-medium text-gray-500 dark:text-gray-400">{plan.price_period}</span>}
                            </div>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <ul className="space-y-4">
                                {plan.features.map(feature => (
                                    <li key={feature} className="flex items-start">
                                        <CheckIcon />
                                        <span className="ml-3 text-gray-700 dark:text-gray-300">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <Button 
                                size="lg" 
                                className={`w-full ${plan.name === 'Pro' ? 'bg-pro hover:shadow-pro/30 focus-visible:ring-pro' : ''}`}
                                variant={plan.name === "Pro" ? 'primary' : 'secondary'}
                                onClick={() => handleSelectPlan(plan.name as SubscriptionPlan)}
                                disabled={subscriptionPlan === plan.name}
                            >
                                {subscriptionPlan === plan.name ? 'Current Plan' : `Choose ${plan.name}`}
                            </Button>
                        </CardFooter>
                    </Card>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default PricingPage;