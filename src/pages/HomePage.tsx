import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Lightbulb, 
  Users, 
  TrendingUp, 
  Star, 
  ArrowRight,
  Zap,
  MessageCircle,
  Award
} from 'lucide-react';

export default function HomePage() {
  const features = [
    {
      icon: Lightbulb,
      title: 'Share Your Ideas',
      description: 'Submit your startup concepts and get them in front of the right audience.',
    },
    {
      icon: Users,
      title: 'Community Feedback',
      description: 'Receive valuable insights from entrepreneurs, mentors, and community members.',
    },
    {
      icon: Star,
      title: 'Expert Mentorship',
      description: 'Get detailed feedback from experienced mentors and industry experts.',
    },
    {
      icon: TrendingUp,
      title: 'Track Progress',
      description: 'Monitor your idea\'s evolution and see how the community responds.',
    },
  ];

  const stats = [
    { label: 'Ideas Shared', value: '2,543' },
    { label: 'Active Mentors', value: '184' },
    { label: 'Community Members', value: '12,847' },
    { label: 'Success Stories', value: '76' },
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Founder, TechFlow',
      avatar: 'SC',
      content: 'The feedback I received here was instrumental in refining my idea. Now we\'re a funded startup!',
    },
    {
      name: 'Marcus Rodriguez',
      role: 'Mentor & Angel Investor',
      avatar: 'MR',
      content: 'I love being able to help early-stage entrepreneurs. The quality of ideas here is exceptional.',
    },
    {
      name: 'Emily Johnson',
      role: 'Community Member',
      avatar: 'EJ',
      content: 'It\'s fascinating to see innovative ideas and contribute to the startup ecosystem.',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8"
            >
              <div className="inline-flex items-center px-4 py-2 bg-white/50 backdrop-blur-sm rounded-full border border-white/20 mb-6">
                <Zap className="h-5 w-5 text-purple-600 mr-2" />
                <span className="text-sm font-medium text-gray-700">
                  Join 15K+ entrepreneurs and mentors
                </span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                Turn Your{' '}
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Startup Ideas
                </span>{' '}
                Into Reality
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
                Share your startup concepts, get expert feedback from mentors, and engage with a community 
                of entrepreneurs who are passionate about innovation and growth.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6"
            >
              <Link
                to="/submit"
                className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center justify-center group"
              >
                Submit Your Idea
                <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/discover"
                className="w-full sm:w-auto text-gray-700 bg-white px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 border border-gray-200 transition-colors flex items-center justify-center"
              >
                Explore Ideas
              </Link>
            </motion.div>
          </div>
        </div>

        {/* Floating Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-20 left-10 w-16 h-16 bg-blue-200 rounded-full opacity-20"
          />
          <motion.div
            animate={{ y: [0, 20, 0] }}
            transition={{ duration: 3, repeat: Infinity, delay: 1 }}
            className="absolute top-32 right-20 w-12 h-12 bg-purple-200 rounded-full opacity-30"
          />
          <motion.div
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 5, repeat: Infinity, delay: 2 }}
            className="absolute bottom-20 left-1/4 w-20 h-20 bg-pink-200 rounded-full opacity-25"
          />
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Validate Your Ideas
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              From concept to launch, our platform provides the tools and community 
              support you need to turn ideas into successful startups.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Loved by Entrepreneurs Worldwide
            </h2>
            <p className="text-xl text-gray-600">
              See what our community has to say about their experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-6 border border-gray-200"
              >
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mr-4">
                    <span className="text-white font-medium">
                      {testimonial.avatar}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                    <p className="text-sm text-gray-600">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-gray-700 italic">"{testimonial.content}"</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Share Your Next Big Idea?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of entrepreneurs who are building the future, one idea at a time.
            </p>
            <Link
              to="/signup"
              className="inline-flex items-center bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors group"
            >
              Get Started Free
              <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}