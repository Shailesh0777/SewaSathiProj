import { useState } from 'react';
import './FAQ.css';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const FAQ = () => {
  const [openId, setOpenId] = useState<number | null>(null);

  const faqItems: FAQItem[] = [
    {
      id: 1,
      question: "What services does Sewa Sathi offer?",
      answer: "Sewa Sathi offers a wide range of professional home services including plumbing, electrical work, carpentry, cleaning, painting, appliance repair, and many more. Our professionals are vetted and experienced in their respective fields."
    },
    {
      id: 2,
      question: "How do I book a service?",
      answer: "Booking is simple! Browse our services, select the one you need, choose your preferred date and time, and complete the payment. You'll receive a confirmation and our professional will contact you shortly to confirm the appointment."
    },
    {
      id: 3,
      question: "Are the professionals verified?",
      answer: "Yes, all our service professionals go through a thorough verification process including background checks, skill verification, and customer reviews. We prioritize your safety and satisfaction."
    },
    {
      id: 4,
      question: "What if I need to reschedule my appointment?",
      answer: "You can reschedule your appointment up to 24 hours before the scheduled time through your account dashboard. Simply select a new date and time that works for you."
    },
    {
      id: 5,
      question: "How is pricing determined?",
      answer: "Pricing is transparent and determined based on the type of service, complexity, and your location. You'll see the exact cost before confirming your booking with no hidden charges."
    },
    {
      id: 6,
      question: "What is your cancellation policy?",
      answer: "Cancellations made more than 24 hours before the service are eligible for a full refund. Cancellations within 24 hours may incur a cancellation fee. Refer to our terms and conditions for detailed information."
    }
  ];

  const toggleFAQ = (id: number) => {
    setOpenId(openId === id ? null : id);
  };

  return (
    <section className="faq-section">
      <div className="faq-container">
        <div className="faq-header">
          <h2>Frequently Asked Questions</h2>
          <p>Find answers to common questions about our services</p>
        </div>

        <div className="faq-items">
          {faqItems.map((item) => (
            <div 
              className={`faq-item ${openId === item.id ? 'active' : ''}`} 
              key={item.id}
            >
              <button 
                className="faq-question"
                onClick={() => toggleFAQ(item.id)}
              >
                <span className="faq-question-text">{item.question}</span>
                <span className="faq-icon">
                  {openId === item.id ? '−' : '+'}
                </span>
              </button>
              {openId === item.id && (
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="faq-cta">
          <p>Still have questions?</p>
          <a href="/contact" className="contact-support-btn">Contact Our Support</a>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
