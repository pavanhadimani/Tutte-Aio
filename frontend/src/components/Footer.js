import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-primary text-xl font-semibold mb-3">CITNC ERP</h3>
            <p className="text-slate-600 text-sm leading-relaxed">Cambridge Institute of Technology North Campus</p>
            <p className="text-slate-600 text-sm leading-relaxed">Bangalore - 560063, Karnataka, India</p>
          </div>
          
          <div>
            <h4 className="text-slate-900 text-base font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <a href="/dashboard" className="text-slate-600 text-sm hover:text-primary transition-colors">
                  Dashboard
                </a>
              </li>
              <li>
                <a href="/noc" className="text-slate-600 text-sm hover:text-primary transition-colors">
                  NOC System
                </a>
              </li>
              <li>
                <a href="/profile" className="text-slate-600 text-sm hover:text-primary transition-colors">
                  Profile
                </a>
              </li>
            </ul>
          </div>
          
          <div>
            <h4 className="text-slate-900 text-base font-semibold mb-3">Support</h4>
            <ul className="space-y-2">
              <li>
                <a href="/help" className="text-slate-600 text-sm hover:text-primary transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="/contact" className="text-slate-600 text-sm hover:text-primary transition-colors">
                  Contact Us
                </a>
              </li>
              <li>
                <a href="/faq" className="text-slate-600 text-sm hover:text-primary transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="pt-5 border-t border-slate-200 text-center">
          <p className="text-slate-600 text-sm">
            &copy; {new Date().getFullYear()} Cambridge Institute of Technology North Campus. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
