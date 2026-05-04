import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearError, loginUser } from '../features/auth/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';

const schema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup.string().min(8, 'Must be at least 8 chars').required('Password is required'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Passwords must match')
}).required();

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector(state => state.auth);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    dispatch(clearError());
    if (isAuthenticated) {
        navigate('/dashboard');
    }
  }, [isAuthenticated, navigate, dispatch]);

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser({ name: data.name, email: data.email, password: data.password }));
    if (!result.error) {
       // login immediately after
       dispatch(loginUser({ email: data.email, password: data.password }));
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create an account
          </h2>
        </div>
        
        <ErrorMessage message={error} />
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
          <div className="rounded-md shadow-sm space-y-4">
            <div>
              <label>Full Name</label>
              <input {...register('name')} className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 text-gray-900 sm:text-sm" />
              <p className="text-red-500 text-xs mt-1">{errors.name?.message}</p>
            </div>
            <div>
              <label>Email address</label>
              <input {...register('email')} className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 text-gray-900 sm:text-sm" />
              <p className="text-red-500 text-xs mt-1">{errors.email?.message}</p>
            </div>
            <div>
              <label>Password</label>
              <input type="password" {...register('password')} className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 text-gray-900 sm:text-sm" />
              <p className="text-red-500 text-xs mt-1">{errors.password?.message}</p>
            </div>
            <div>
              <label>Confirm Password</label>
              <input type="password" {...register('confirmPassword')} className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 text-gray-900 sm:text-sm" />
              <p className="text-red-500 text-xs mt-1">{errors.confirmPassword?.message}</p>
            </div>
          </div>

          <div>
            <button type="submit" disabled={loading} className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50">
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
          
          <div className="text-center text-sm">
            <span className="text-gray-600">Already have an account? </span>
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;