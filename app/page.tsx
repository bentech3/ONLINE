import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { 
  Bell, 
  Shield, 
  Zap, 
  Users, 
  Search, 
  Clock,
  TrendingUp,
  Layout,
  ArrowRight 
} from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Bell className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">BBUC ONBS</h1>
              <p className="text-xs text-slate-600">Bishop Barham University College</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center space-x-6">
            <Link href="/about" className="text-slate-600 hover:text-slate-900 transition">
              About
            </Link>
            <Link href="/notices" className="text-slate-600 hover:text-slate-900 transition">
              Notices
            </Link>
            <Link href="/contact" className="text-slate-600 hover:text-slate-900 transition">
              Contact
            </Link>
          </nav>
          <div className="flex items-center space-x-3">
            <Link href="/auth/login">
              <Button variant="ghost">Login</Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-4xl">
          <div className="inline-block mb-4 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
            🎓 Official University Communication Platform
          </div>
          <h2 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
            Stay Connected with
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"> BBUC</span>
          </h2>
          <p className="text-xl text-slate-600 mb-8 leading-relaxed">
            The modern, centralized digital notice board system. Get real-time updates on academic announcements, 
            events, administrative notices, and campus news—all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/notices">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8">
                View Notices
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/auth/register">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold text-slate-900 mb-4">
              Powerful Features for Everyone
            </h3>
            <p className="text-slate-600 max-w-2xl mx-auto">
              Built for security, reliability, and ease of use across all devices
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <FeatureCard 
              icon={<Bell className="w-8 h-8" />}
              title="Real-Time Notifications"
              description="Get instant alerts for important notices via email, push, and in-app"
            />
            <FeatureCard 
              icon={<Shield className="w-8 h-8" />}
              title="Enterprise Security"
              description="Multi-factor authentication and role-based access control"
            />
            <FeatureCard 
              icon={<Zap className="w-8 h-8" />}
              title="Lightning Fast"
              description="Optimized performance for thousands of concurrent users"
            />
            <FeatureCard 
              icon={<Search className="w-8 h-8" />}
              title="Advanced Search"
              description="Find any notice instantly with powerful filters and full-text search"
            />
            <FeatureCard 
              icon={<Users className="w-8 h-8" />}
              title="Multi-Level Approval"
              description="Configurable workflows with complete audit trails"
            />
            <FeatureCard 
              icon={<Clock className="w-8 h-8" />}
              title="Schedule Publishing"
              description="Set future publish dates and automatic expiry"
            />
            <FeatureCard 
              icon={<TrendingUp className="w-8 h-8" />}
              title="Analytics Dashboard"
              description="Track views, engagement, and notice performance"
            />
            <FeatureCard 
              icon={<Layout className="w-8 h-8" />}
              title="Digital Signage"
              description="Auto-scrolling display mode for corridor screens"
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center text-white">
            <div>
              <div className="text-4xl font-bold mb-2">10K+</div>
              <div className="text-blue-100">Active Users</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">500+</div>
              <div className="text-blue-100">Daily Notices</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">99.9%</div>
              <div className="text-blue-100">Uptime</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-blue-100">Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center max-w-3xl">
          <h3 className="text-4xl font-bold text-slate-900 mb-6">
            Ready to Stay Updated?
          </h3>
          <p className="text-xl text-slate-600 mb-8">
            Join thousands of BBUC students and staff using the official notice board system
          </p>
          <Link href="/auth/register">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-12">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-12 px-4">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-slate-900 mb-4">BBUC ONBS</h4>
              <p className="text-slate-600 text-sm">
                Official Online Notice Board System for Bishop Barham University College
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/notices" className="text-slate-600 hover:text-slate-900">Browse Notices</Link></li>
                <li><Link href="/about" className="text-slate-600 hover:text-slate-900">About Us</Link></li>
                <li><Link href="/contact" className="text-slate-600 hover:text-slate-900">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/help" className="text-slate-600 hover:text-slate-900">Help Center</Link></li>
                <li><Link href="/privacy" className="text-slate-600 hover:text-slate-900">Privacy Policy</Link></li>
                <li><Link href="/terms" className="text-slate-600 hover:text-slate-900">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-900 mb-4">Contact</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>Kabale, Uganda</li>
                <li>info@bbuc.ac.ug</li>
                <li>+256 xxx xxx xxx</li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-8 text-center text-slate-600 text-sm">
            © {new Date().getFullYear()} Bishop Barham University College. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { 
  icon: React.ReactNode
  title: string
  description: string 
}) {
  return (
    <Card className="border-none shadow-lg hover:shadow-xl transition-shadow">
      <CardContent className="p-6">
        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center text-white mb-4">
          {icon}
        </div>
        <h4 className="font-semibold text-slate-900 mb-2 text-lg">{title}</h4>
        <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  )
}