
import React from 'react';
import { Booking } from '../types';

const LabelValue = ({ label, value }: { label: string; value?: string | number }) => (
  <div className="flex-1 min-w-0 border-b border-slate-300 pb-1">
    <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">{label}</span>
    <span className="text-sm font-medium text-slate-900 block truncate h-5">{value || ''}</span>
  </div>
);

const SectionLineItem: React.FC<{ part: string; condition: string }> = ({ part, condition }) => (
  <div className="flex justify-between items-center py-2 border-b border-slate-200">
    <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">{part}</span>
    <span className="text-xs font-black text-slate-900 uppercase">{condition}</span>
  </div>
);

const PageWrapper: React.FC<{ children: React.ReactNode; pageNumber: number }> = ({ children, pageNumber }) => (
  <div className="w-[210mm] min-h-[297mm] bg-white mx-auto shadow-2xl mb-12 p-[15mm] flex flex-col relative print:shadow-none print:m-0 print:mb-0 print:break-after-page">
    <div className="flex-1">
      <div className="flex justify-between items-start mb-8">
        <div>
          <div className="flex flex-col items-start gap-1">
            <span className="text-3xl font-black tracking-tighter text-slate-900">TNB CARS</span>
            <div className="w-full h-1 bg-blue-600 rounded-full"></div>
          </div>
          <p className="text-[10px] font-bold text-slate-500 mt-1 uppercase tracking-widest">www.tnbcars.com.au</p>
        </div>
        <div className="text-right">
          <p className="text-[11px] font-black text-slate-900">ABN: 97676498534</p>
        </div>
      </div>
      {children}
    </div>
    <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Page {pageNumber} of 9</span>
    </div>
  </div>
);

export const AgreementPDF: React.FC<{ data: Booking }> = ({ data }) => {
  const conditionItems = [
    { part: "Front Passenger Mat", condition: data.checklist?.frontPassengerMat ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Front Driver Mat", condition: data.checklist?.frontDriverMat ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Rear Passenger Mat", condition: data.checklist?.rearPassengerMat ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Trunk Mat", condition: data.checklist?.trunkMat ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Trunk Liner", condition: data.checklist?.trunkLiner ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Automatic Sunshade", condition: data.checklist?.automaticSunshade ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Car Key", condition: data.checklist?.carKey ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Dashcam", condition: data.checklist?.dashcam ? "GOOD" : "MISSING/DAMAGED" },
    { part: "Front Left Wheel/Rim", condition: data.checklist?.frontLeftDamaged ? "DAMAGED" : "GOOD" },
    { part: "Front Right Wheel/Rim", condition: data.checklist?.frontRightDamaged ? "DAMAGED" : "GOOD" },
    { part: "Rear Left Wheel/Rim", condition: data.checklist?.rearLeftDamaged ? "DAMAGED" : "GOOD" },
    { part: "Rear Right Wheel/Rim", condition: data.checklist?.rearRightDamaged ? "DAMAGED" : "GOOD" },
  ];

  return (
    <div className="bg-slate-200 py-12 print:bg-white print:p-0 no-scrollbar">
      {/* Page 1 */}
      <PageWrapper pageNumber={1}>
        <div className="grid grid-cols-2 gap-8 mb-12">
          <div className="space-y-1 text-xs text-slate-600 font-medium">
            <p>28 Jardine Drive</p>
            <p>Edmondson Park, NSW</p>
            <p>Phone: 0450 231 605</p>
            <p>Email: admin@tnbcars.com.au</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
            <p className="text-[10px] font-black uppercase text-slate-400 mb-2">Bank Details :</p>
            <p className="text-xs font-black text-slate-900">TNB Cars Pty. Ltd.</p>
            <p className="text-xs font-medium text-slate-600 mt-1">Westpac</p>
            <p className="text-xs font-medium text-slate-600">BSB : <span className="font-bold">032372</span></p>
            <p className="text-xs font-medium text-slate-600">Account : <span className="font-bold">498774</span></p>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-10">
          <div className="h-1 flex-1 bg-blue-600"></div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight whitespace-nowrap px-4">Vehicle Lease Agreement</h1>
          <div className="h-1 flex-1 bg-blue-600"></div>
        </div>

        <section className="mb-10">
          <h2 className="text-xl font-black text-slate-900 mb-4">1. Parties</h2>
          <p className="text-xs leading-relaxed text-slate-600 font-medium mb-6">
            This Vehicle Lease Agreement (“Agreement”) is entered into between <span className="font-bold text-slate-900">TNB Cars Pty. Ltd.</span> (“Owner”) and the Hirer identified below. This Agreement commences on the Commencement Date and continues until terminated in accordance with its terms. The minimum lease term is two (2) weeks unless otherwise agreed in writing.
          </p>

          <div className="space-y-8">
            <h3 className="text-base font-black text-slate-900 uppercase tracking-widest border-b-4 border-slate-900 pb-1 w-fit">Hirer Details</h3>
            <div className="grid grid-cols-1 gap-6">
              <LabelValue label="Full Name" value={data.customerName} />
              <LabelValue label="Address" value={data.customerAddress} />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <LabelValue label="Date of Birth" value={data.customerDOB} />
              <LabelValue label="Mobile" value={data.customerMobile} />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <LabelValue label="Driver Licence No" value={data.customerLicenseNo} />
              <LabelValue label="License Expiry Date" value={data.customerLicenseExpiry} />
            </div>
            <div className="grid grid-cols-1">
              <LabelValue label="Email" value={data.customerEmail} />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <LabelValue label="Emergency Contact Name" value={data.emergencyContactName} />
              <LabelValue label="Emergency Contact Number" value={data.emergencyContactNumber} />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <LabelValue label="Commence Date" value={data.startDate} />
              <LabelValue label="End Date" value={data.endDate || 'Ongoing'} />
            </div>
          </div>
        </section>
      </PageWrapper>

      {/* Page 2 */}
      <PageWrapper pageNumber={2}>
        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">2. Acknowledgement, Insurance & Liability</h2>
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-black text-slate-900 mb-2">Excess for Damages</h4>
              <p className="text-xs leading-relaxed text-slate-600 font-medium">
                The Hirer acknowledges full responsibility for the vehicle during the lease period. The Hirer is liable for all loss, damage, theft, or claims arising from use of the vehicle, regardless of fault, subject to applicable insurance.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-8">
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Standard Insurance Excess Fee</p>
                <p className="text-lg font-black text-slate-900">$ {data.insuranceExcess}</p>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Age Excess Fee (If applicable)</p>
                <p className="text-lg font-black text-slate-900">$ {data.ageExcess}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">3. Vehicle Details</h2>
          <div className="grid grid-cols-3 gap-6 mb-6">
            <LabelValue label="Year" value={data.carYear} />
            <LabelValue label="Make" value={data.carMake} />
            <LabelValue label="Model" value={data.carModel} />
          </div>
          <div className="grid grid-cols-3 gap-6 mb-6">
            <LabelValue label="Colour" value={data.carColour} />
            <LabelValue label="Body Type" value={data.carBodyType} />
            <LabelValue label="Registration" value={data.carRegistration} />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <LabelValue label="VIN" value={data.carVIN} />
            <div className="flex gap-2 items-end">
               <div className="flex-1 border-b border-slate-300 pb-1">
                 <span className="text-[10px] uppercase font-bold text-slate-500 block mb-0.5">Odometer</span>
                 <span className="text-sm font-medium text-slate-900 block truncate h-5">{data.carOdometer}</span>
               </div>
               <span className="text-xs font-black text-slate-400 pb-1">Km</span>
            </div>
          </div>
          <p className="text-[9px] text-slate-400 font-bold mt-2 uppercase italic">(Odometer from the date of contract)</p>
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-4">4. Toll Account Details</h2>
          <p className="text-xs leading-relaxed text-slate-600 font-medium mb-6">
            The Hirer is solely responsible for all tolls and road charges incurred during the hire period. Where a toll notice is issued to the Owner due to unpaid tolls, a <span className="font-bold text-slate-900">$10 administration fee</span> per toll notice will apply in addition to the toll amount.
          </p>
          <div className="grid grid-cols-3 gap-6">
            <LabelValue label="E-Tag Provider" value={data.tollProvider} />
            <LabelValue label="Account No." value={data.tollAccountNo} />
            <LabelValue label="Tag No." value={data.tollTagNo} />
          </div>
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-4">5. Fees & Bond</h2>
          <p className="text-xs leading-relaxed text-slate-600 font-medium mb-6">
            The bond is held as security against damage, cleaning costs, tolls, fines, excess charges, or unpaid fees and may be applied accordingly.
          </p>
          <div className="grid grid-cols-2 gap-12">
            <div className="flex items-center gap-4">
              <LabelValue label="Weekly Fee $" value={data.weeklyFee} />
              <span className="text-[10px] font-black text-slate-400 uppercase whitespace-nowrap pb-1">(GST Included)</span>
            </div>
            <div className="flex items-center gap-4">
              <LabelValue label="Bond $" value={data.bond} />
              <span className="text-[10px] font-black text-slate-400 uppercase whitespace-nowrap pb-1">(GST Excluded)</span>
            </div>
          </div>
        </section>
      </PageWrapper>

      {/* Page 3 - NEW SECTION 6 DESIGN */}
      <PageWrapper pageNumber={3}>
        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">6. Vehicle Condition Checklist</h2>
          <div className="space-y-0 mb-8 border-t border-slate-200">
            <div className="flex justify-between items-center py-2 bg-slate-50 px-2 border-b border-slate-300">
               <span className="text-[10px] font-black uppercase text-slate-400">Part Name</span>
               <span className="text-[10px] font-black uppercase text-slate-400 text-right">Condition</span>
            </div>
            {conditionItems.map((item, idx) => (
              <SectionLineItem key={idx} part={item.part} condition={item.condition} />
            ))}
          </div>
          {data.checklist?.notes && (
            <div className="mt-4 p-4 bg-slate-50 border border-slate-100 rounded-xl italic text-xs text-slate-600">
               Notes: {data.checklist.notes}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-black text-slate-900 mb-6">7. Vehicle Use & Maintenance</h2>
          <div className="space-y-6 text-xs text-slate-600 leading-relaxed font-medium">
            <p>
              <span className="font-bold text-slate-900">i) Care and Roadworthiness:</span> The Hirer must at all times operate and maintain the vehicle in a safe, clean, and roadworthy condition. Smoking, vaping, or the consumption of food or beverages inside the vehicle is strictly prohibited. Where evidence of such activity is identified, the Hirer agrees to pay a <span className="font-bold text-slate-900">cleaning and odour remediation fee of $200</span>, which may be deducted from the bond or charged separately.
            </p>
            <p>
              <span className="font-bold text-slate-900">ii) Maintenance Obligations:</span> The Hirer is responsible for ensuring that the vehicle is serviced strictly in accordance with the manufacturer’s service schedule and as indicated on the service reminder or windscreen service sticker. Any mechanical damage, fault, or repair required as a result of negligence, misuse, abuse, failure to service, or unauthorised operation of the vehicle shall be the sole financial responsibility of the Hirer and must be rectified at the Hirer’s expense.
            </p>
            <p>
              <span className="font-bold text-slate-900">iii) Tyres and Wheels:</span> The Hirer is fully responsible for all costs associated with tyre punctures, tyre damage, wheel damage, or damage to the spare tyre during the hire period, including any roadside assistance or tow truck fees required as a result. A <span className="font-bold text-slate-900">$120 inspection and administration fee</span> will apply where tyre damage or abnormal wear is identified upon return of the vehicle.
            </p>
          </div>
        </section>
      </PageWrapper>

      {/* Page 4 */}
      <PageWrapper pageNumber={4}>
         <section className="mb-12">
           <div className="text-xs text-slate-600 leading-relaxed font-medium space-y-4">
             <p>The Hirer must ensure tyre rotation is completed every 30,000 kilometres, and valid receipts must be provided to TNB Cars upon request as proof of compliance.</p>
             <p><span className="font-bold text-slate-900">iv) Dashboard Warnings and Mechanical Alerts:</span> If any warning lights, alerts, error messages, or abnormal performance issues appear on the vehicle dashboard, the Hirer must immediately cease driving where safe to do so and notify TNB Cars or the applicable roadside assistance provider without delay.</p>
           </div>
         </section>

         <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">8. Tolls, Fines & Infringements</h2>
          <div className="space-y-4 text-xs text-slate-600 leading-relaxed font-medium">
            <p><span className="font-bold text-slate-900">i) E-Tag Use and Toll Charges:</span> The Hirer must ensure that the vehicle’s E-Tag remains securely affixed to the windscreen at all times...</p>
            <p><span className="font-bold text-slate-900">ii) Outstanding Tolls:</span> The Hirer is responsible for regularly monitoring and promptly settling all toll charges incurred during the hire period...</p>
            <p><span className="font-bold text-slate-900">iii) Fines and Infringements:</span> All traffic, parking, speeding, red-light, or other infringement notices issued in relation to the vehicle during the hire period are the sole responsibility of the Hirer, regardless of fault. A <span className="font-bold text-slate-900">$15 administration and processing fee</span> will apply to each parking or traffic infringement.</p>
          </div>
         </section>

         <section>
          <h2 className="text-xl font-black text-slate-900 mb-6">9. Accident & Incident Procedures</h2>
          <p className="text-xs mb-4 font-medium">In the event of an accident, the Hirer must immediately notify TNB Cars and provide:</p>
          <ul className="text-xs space-y-2 list-disc pl-4 font-medium text-slate-600 mb-8">
            <li>Names of all parties involved</li>
            <li>Contact details</li>
            <li>Photographs of the incident</li>
            <li>Date, time, and location</li>
            <li>Insurance details</li>
            <li>Description of events</li>
          </ul>
          <div className="p-6 border-2 border-red-100 bg-red-50 rounded-[2rem] flex items-center gap-4">
             <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-2xl font-black">!</div>
             <p className="text-sm font-black text-red-600 uppercase tracking-widest leading-tight">Failure to comply may result in penalties.</p>
          </div>
         </section>
      </PageWrapper>

      {/* Page 5 */}
      <PageWrapper pageNumber={5}>
        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">10. Payment Terms</h2>
          <div className="space-y-6 text-xs text-slate-600 leading-relaxed font-medium">
            <p><span className="font-bold text-slate-900">i) Weekly Lease Payments:</span> The Hirer must ensure that sufficient cleared funds are available in the nominated account at least 24 hours prior to the scheduled weekly debit. Where a payment is dishonoured or unsuccessful for any reason, a <span className="font-bold text-slate-900">$25 dishonour fee per day</span> will apply.</p>
            <p><span className="font-bold text-slate-900">ii) Credit and Debit Card Transactions:</span> All payments made by credit card or debit card are subject to a <span className="font-bold text-slate-900">1.9% payment processing fee</span>.</p>
            <p><span className="font-bold text-slate-900">iii) Financial Hardship Arrangements:</span> Hirer may submit a written request for temporary payment deferment... Where approved, a <span className="font-bold text-slate-900">$45 per week administration fee</span> will apply.</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-black text-slate-900 mb-6">11. Vehicle Return Procedures</h2>
          <div className="space-y-6 text-xs text-slate-600 leading-relaxed font-medium">
            <p><span className="font-bold text-slate-900">i) Notice of Return:</span> The Hirer must provide a minimum of <span className="font-bold text-slate-900">fourteen (14) days’</span> written notice prior to the intended return.</p>
            <p><span className="font-bold text-slate-900">ii) Condition Upon Return:</span> The vehicle must be returned in a professionally cleaned condition, free from excessive dirt, stains, odours, or personal belongings, and with a full tank of fuel.</p>
            <p><span className="font-bold text-slate-900">iii) Bond Refund and Reconciliation:</span> The security bond shall be refunded within <span className="font-bold text-slate-900">twenty-one (21) days</span> of the vehicle’s return, subject to reconciliation.</p>
            <p><span className="font-bold text-slate-900">iv) Damage Responsibility:</span> The Hirer is fully responsible for the repair of any damage to the vehicle, including but not limited to rims, tyres, wheels, interior fittings, and exterior bodywork.</p>
          </div>
        </section>
      </PageWrapper>

      {/* Page 6 */}
      <PageWrapper pageNumber={6}>
        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">12. Termination and Breach of Contract</h2>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mb-6">TNB Cars reserves the right to terminate this Agreement immediately and without prior notice where the Hirer breaches any term or condition of this Agreement. Any defacing, removal, or damage to TNB Cars property, branding, or vehicles shall constitute a material breach...</p>
        </section>
        
        <section className="mb-12">
          <h2 className="text-xl font-black text-slate-900 mb-6">13. Privacy and Data Use</h2>
          <p className="text-xs text-slate-600 font-medium leading-relaxed mb-6">TNB Cars will collect, use, store, and disclose personal information strictly in accordance with the <span className="font-bold">Privacy Act 1988 (Cth)</span> and the <span className="font-bold">Privacy and Personal Information Protection Act 1998 (NSW)</span>.</p>
        </section>

        <section>
          <h2 className="text-xl font-black text-slate-900 mb-6">14. Dispute Resolution</h2>
          <p className="text-xs text-slate-600 font-medium leading-relaxed">Any dispute, controversy, or claim arising out of or in connection with this Agreement must first be referred to good-faith negotiations between the parties. If the dispute is not resolved through negotiation, the parties agree to attempt to resolve the dispute by mediation before commencing any court proceedings or litigation...</p>
        </section>
      </PageWrapper>

      {/* Page 7 */}
      <PageWrapper pageNumber={7}>
        <div className="flex items-center gap-4 mb-10 mt-10">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight whitespace-nowrap">Signatures</h1>
          <div className="h-1 flex-1 bg-slate-200"></div>
        </div>

        <div className="p-8 border-2 border-slate-200 rounded-[2.5rem] bg-slate-50/50 mb-20">
          <h4 className="text-sm font-black text-slate-900 mb-4 uppercase tracking-widest">Declaration</h4>
          <p className="text-xs text-slate-600 font-medium leading-relaxed italic">
            By signing this Agreement, both parties confirm that they have read, understood, and agreed to be bound by all terms and conditions set out herein. The Hirer acknowledges responsibility for complying with this Agreement and confirms that all information provided is true and correct. TNB Cars confirms its authority to enter into this Agreement. This Agreement may be executed electronically and shall have the same legal effect as an original signed document.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-20 gap-y-24 pt-12">
          <div className="space-y-2">
            <div className="h-px bg-slate-400 w-full mb-4"></div>
            <p className="text-sm font-black text-slate-900">Hirer</p>
          </div>
          <div className="space-y-2">
            <div className="h-px bg-slate-400 w-full mb-4"></div>
            <p className="text-sm font-black text-slate-900">Date</p>
          </div>
          <div className="space-y-2">
            <div className="h-px bg-slate-400 w-full mb-4"></div>
            <p className="text-sm font-black text-slate-900">TNB Cars Pty. Ltd.</p>
          </div>
          <div className="space-y-2">
            <div className="h-px bg-slate-400 w-full mb-4"></div>
            <p className="text-sm font-black text-slate-900">Date</p>
          </div>
        </div>
      </PageWrapper>

      {/* Page 8 - Payment Auth */}
      <PageWrapper pageNumber={8}>
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-2xl font-black text-slate-900">Payment Authorisation Form</h2>
          <div className="flex gap-2 grayscale opacity-50">
             <div className="w-10 h-6 bg-slate-100 rounded border border-slate-200"></div>
             <div className="w-10 h-6 bg-slate-100 rounded border border-slate-200"></div>
          </div>
        </div>

        <section className="mb-12">
          <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-widest border-b border-slate-100 pb-2">1. Card Details</h3>
          <div className="space-y-6">
            <div className="grid grid-cols-4 gap-4 items-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Card Type</span>
              <div className="flex items-center gap-2"><div className={`w-4 h-4 border rounded ${data.cardDetails?.type === 'Visa' ? 'bg-slate-900' : ''}`}></div><span className="text-xs font-bold">Visa</span></div>
              <div className="flex items-center gap-2"><div className={`w-4 h-4 border rounded ${data.cardDetails?.type === 'Mastercard' ? 'bg-slate-900' : ''}`}></div><span className="text-xs font-bold">Mastercard</span></div>
              <div className="flex items-center gap-2"><div className={`w-4 h-4 border rounded ${data.cardDetails?.type === 'Amex' ? 'bg-slate-900' : ''}`}></div><span className="text-xs font-bold">Amex</span></div>
            </div>
            <LabelValue label="Cardholder Name (As shown on card)" value={data.cardDetails?.holderName} />
            <div className="grid grid-cols-3 gap-6">
              <LabelValue label="Card Number" value={data.cardDetails?.number} />
              <LabelValue label="Expiry Date" value={data.cardDetails?.expiry} />
              <LabelValue label="CVC" value={data.cardDetails?.cvc} />
            </div>
          </div>
        </section>

        <section className="mb-12">
          <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-widest border-b border-slate-100 pb-2">2. Bank Details</h3>
          <div className="space-y-6">
            <LabelValue label="Account Holder's Name" value={data.bankDetails?.holderName} />
            <div className="grid grid-cols-2 gap-6">
              <LabelValue label="Bank Name" value={data.bankDetails?.bankName} />
              <LabelValue label="Branch" value={data.bankDetails?.branch} />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <LabelValue label="BSB" value={data.bankDetails?.bsb} />
              <LabelValue label="Account No." value={data.bankDetails?.accountNo} />
            </div>
          </div>
        </section>

        <div className="text-xs leading-relaxed text-slate-600 font-medium py-8 border-y border-slate-100 mb-12">
          I, <span className="px-12 border-b border-slate-300 mx-2">{data.customerName}</span> hereby authorise <span className="font-black text-slate-900">TNB Cars Pty. Ltd.</span> to debit or charge the credit or debit card details provided above for all amounts payable under this vehicle hire agreement, including agreed hire fees, charges, penalties, and any additional costs incurred in accordance with the contract. I acknowledge and consent to my card details being securely stored on file for the purpose of processing current and future transactions related to my account.
        </div>

        <div className="grid grid-cols-2 gap-20 pt-8">
           <div className="space-y-2">
            <div className="h-px bg-slate-400 w-full mb-4"></div>
            <p className="text-sm font-black text-slate-900">Hirer’s Signature</p>
          </div>
          <div className="space-y-2">
            <div className="h-px bg-slate-400 w-full mb-4"></div>
            <p className="text-sm font-black text-slate-900">Date</p>
          </div>
        </div>
      </PageWrapper>

      {/* Page 9 */}
      <PageWrapper pageNumber={9}>
        <h2 className="text-2xl font-black text-slate-900 mb-8">Security Bond – Purpose and Conditions</h2>
        <div className="space-y-8 text-xs text-slate-600 leading-relaxed font-medium">
          <p>
            At <span className="font-bold text-slate-900">TNB Cars</span>, we are committed to providing a reliable, safe, and high-quality vehicle hire experience. To maintain the condition, safety, and availability of our fleet, and to protect against potential financial exposure arising during the hire period, a security bond is required from the Hirer at the commencement of this Agreement.
          </p>
          <p>The security bond is held as a safeguard and serves the following purposes:</p>
          
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">i) Vehicle Damage and Condition Protection</h4>
          <p>The bond may be applied to cover the cost of repairing any damage, excessive wear and tear, or misuse of the vehicle occurring during the hire period, beyond fair wear and tear. This ensures that vehicles can be promptly restored to a safe, roadworthy, and presentable condition for future use.</p>
          
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">ii) Tolls, Parking Charges, and Infringements</h4>
          <p>Toll road charges, parking fines, traffic infringements, or related notices may be issued in the name of TNB Cars due to vehicle registration or linked toll accounts. The bond assists in settling these charges in a timely manner and helps avoid late fees, penalties, or administrative costs.</p>
          
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">iii) Compliance and Responsible Use</h4>
          <p>The security bond acts as a compliance measure, encouraging responsible use of the vehicle and adherence to the terms of this Agreement, including lawful operation of the vehicle and timely payment of all charges incurred during the hire period.</p>

          <div className="pt-8 mt-8 border-t border-slate-200">
            <h4 className="text-lg font-black text-slate-900 mb-4">Bond Refund</h4>
            <p className="mb-4">The security bond is fully refundable within <span className="font-bold text-slate-900">twenty-eight (28) days</span> following the end of the hire period, provided that:</p>
            <ul className="space-y-2 list-disc pl-4 mb-6">
              <li>The vehicle is returned in the same condition as at the commencement of hire, fair wear and tear excepted</li>
              <li>All tolls, fines, damages, and other outstanding charges have been fully paid or reconciled</li>
              <li>No breaches of this Agreement remain unresolved</li>
            </ul>
            <p>If deductions are required, TNB Cars will apply only the amount necessary to cover outstanding costs and will refund any remaining balance.</p>
          </div>

          <div className="pt-8 mt-8 border-t border-slate-200">
            <h4 className="text-lg font-black text-slate-900 mb-4">Transparency and Fair Use</h4>
            <p>TNB Cars is committed to transparency, fairness, and trust in all customer dealings. Hirers will be clearly informed of the purpose of the security bond and the circumstances under which deductions may apply. Our objective is to ensure a smooth, professional, and hassle-free rental experience while protecting both our customers and our vehicle fleet.</p>
          </div>
        </div>
      </PageWrapper>
    </div>
  );
};
