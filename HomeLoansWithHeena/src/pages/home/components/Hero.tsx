import { motion } from 'framer-motion';

export default function Hero() {
  return (
    <section className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0">
        <img
          src="https://readdy.ai/api/search-image?query=Happy%20family%20standing%20in%20front%20of%20their%20beautiful%20new%20home%20with%20keys%20in%20hand%2C%20warm%20golden%20hour%20lighting%2C%20modern%20suburban%20house%20with%20manicured%20lawn%2C%20parents%20and%20children%20smiling%20together%2C%20professional%20real%20estate%20photography%20style%2C%20soft%20focus%20background%2C%20welcoming%20atmosphere%2C%20natural%20outdoor%20setting&width=1920&height=1080&seq=hero-mortgage-1&orientation=landscape"
          alt="Happy family in their new home"
          className="w-full h-full object-cover object-top"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/30 to-black/40"></div>
      </div>

      <div className="relative h-full max-w-7xl mx-auto px-6 flex items-end pb-32">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-2xl"
        >
          <div className="inline-block mb-6 px-4 py-2 rounded-full border-2 border-white/80 backdrop-blur-sm">
            <span className="text-white text-sm font-medium">Licensed Loan Officer</span>
          </div>
          
          <h1 className="font-serif mb-6">
            <div className="text-7xl text-white leading-tight">Your Home Financing</div>
            <div className="text-7xl text-white italic leading-tight">Partner for Life</div>
          </h1>
          
          <p className="text-xl text-white/90 mb-8 max-w-xl leading-relaxed">
            Helping families achieve their dream of homeownership with personalized service, competitive rates, and expert guidance every step of the way.
          </p>
          
          <div className="flex gap-4">
            <button className="bg-teal text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-teal/90 transition-all hover:scale-105 whitespace-nowrap cursor-pointer">
              Start Your Application
            </button>
            <button className="bg-white/20 backdrop-blur-sm text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white/30 transition-all border-2 border-white/50 whitespace-nowrap cursor-pointer">
              Calculate Payment
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}