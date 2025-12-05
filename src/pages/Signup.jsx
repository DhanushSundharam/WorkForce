import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuthStore from '../store/useAuthStore';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { User, Mail, Lock, Calendar, AlertCircle } from 'lucide-react';
import { differenceInYears } from 'date-fns';

const Signup = () => {
    const navigate = useNavigate();
    const { register, isLoading, error, clearError } = useAuthStore();

    const [formData, setFormData] = useState({
        name: '',
        dob: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [age, setAge] = useState('');

    useEffect(() => {
        if (formData.dob) {
            const calculatedAge = differenceInYears(new Date(), new Date(formData.dob));
            setAge(calculatedAge);
        } else {
            setAge('');
        }
    }, [formData.dob]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        clearError();

        if (formData.password !== formData.confirmPassword) {
            alert("Passwords don't match!");
            return;
        }

        const success = await register({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            dob: formData.dob,
            age: age
        });

        if (success) {
            navigate('/');
        }
    };

    return (
        <div className="w-full max-w-md space-y-8">
            <div className="text-center">
                <h2 className="text-3xl font-bold text-white">Create Account</h2>
                <p className="mt-2 text-indigo-200">Join the team today</p>
            </div>

            <GlassCard className="p-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-3 rounded-lg flex items-center gap-2 text-sm">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}

                    <Input
                        label="Full Name"
                        icon={User}
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="John Doe"
                    />

                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                            <Input
                                label="Date of Birth"
                                icon={Calendar}
                                type="date"
                                required
                                value={formData.dob}
                                onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Age
                            </label>
                            <div className="h-10 px-3 flex items-center bg-white/50 dark:bg-black/20 border border-white/20 rounded-lg text-gray-500">
                                {age || '-'}
                            </div>
                        </div>
                    </div>

                    <Input
                        label="Email Address"
                        icon={Mail}
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@company.com"
                    />

                    <Input
                        label="Password"
                        icon={Lock}
                        type="password"
                        required
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="••••••••"
                    />

                    <Input
                        label="Confirm Password"
                        icon={Lock}
                        type="password"
                        required
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        placeholder="••••••••"
                    />

                    <Button type="submit" isLoading={isLoading} className="w-full">
                        Sign Up
                    </Button>
                </form>

                <div className="mt-6 text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
                            Sign in
                        </Link>
                    </p>
                </div>
            </GlassCard>
        </div>
    );
};

export default Signup;
