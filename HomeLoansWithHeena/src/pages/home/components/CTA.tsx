import { motion } from 'framer-motion';

export default function CTA() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-3xl overflow-hidden shadow-2xl"
        >
          <div className="relative w-full h-96">
            <img
              src="https://readdy.ai/api/search-image?query=Professional%20loan%20officer%20at%20modern%20desk%20consulting%20with%20happy%20clients%2C%20warm%20office%20lighting%2C%20handshake%20moment%2C%20trust%20and%20partnership%20atmosphere%2C%20contemporary%20office%20interior%2C%20natural%20window%20light%2C%20professional%20business%20setting%2C%20welcoming%20environment&width=1200&height=600&seq=cta-consultation-1&orientation=landscape"
              alt="Consultation meeting"
              className="w-full h-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="text-center mt-12"
        >
          <h2 className="text-4xl md:text-5xl font-serif mb-2">
            <span className="text-gray-900">Ready to start your</span>
          </h2>
          <h2 className="text-4xl md:text-5xl font-serif italic mb-2">
            <span className="text-gray-500">home buying journey?</span>
          </h2>
          <h2 className="text-4xl md:text-5xl font-serif font-bold">
            <span className="text-gray-900">Let's discuss your options</span>
          </h2>
          
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="mt-12 bg-navy text-white px-12 py-5 rounded-full text-lg font-semibold hover:bg-navy-light transition-all shadow-lg hover:shadow-xl whitespace-nowrap cursor-pointer"
          >
            Schedule Free Consultation
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}