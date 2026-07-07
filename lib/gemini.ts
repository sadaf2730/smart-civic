import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY || '';

export const isGeminiConfigured = apiKey.trim() !== '' && apiKey !== 'your-gemini-api-key';

// Initialize Gemini client only if key exists, to avoid crashing on start
const genAI = isGeminiConfigured ? new GoogleGenerativeAI(apiKey) : null;

// Chat helper
export async function getGeminiChatResponse(prompt: string, history: { role: 'user' | 'model'; parts: string[] }[] = []): Promise<string> {
  if (!isGeminiConfigured || !genAI) {
    return getMockChatResponse(prompt);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    // Convert history format to Gemini SDK format
    let formattedHistory = history.map(msg => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: msg.parts[0] || '' }],
    }));

    // Ensure history always begins with a user role
    const firstUserIndex = formattedHistory.findIndex(msg => msg.role === 'user');
    if (firstUserIndex !== -1) {
      formattedHistory = formattedHistory.slice(firstUserIndex);
    } else {
      formattedHistory = [];
    }

    const chat = model.startChat({
      history: formattedHistory,
      generationConfig: {
        maxOutputTokens: 2000,
      }
    });

    const result = await chat.sendMessage(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error('Gemini API Error, falling back to mock response:', error);
    return `[Gemini API Error - Falling back to local assistant mode]\n\n${getMockChatResponse(prompt)}`;
  }
}

// Scheme suggestion helper
export async function getGeminiSchemeRecommendations(profile: {
  age: number;
  gender: string;
  occupation: string;
  income: number;
  state: string;
  education: string;
}): Promise<string> {
  const prompt = `You are an Indian government schemes recommendation assistant. Find the 3 most relevant, active central or state government schemes for the following Indian citizen profile:
Age: ${profile.age}
Gender: ${profile.gender}
Occupation: ${profile.occupation}
Annual Income (INR): ${profile.income}
State: ${profile.state}
Education Level: ${profile.education}

Return the recommendations as a strict JSON array of objects. Do not wrap it in markdown code blocks like \`\`\`json or add any explanation text. The format must be exactly like this:
[
  {
    "name": "Scheme Name",
    "benefits": "Short bullet list of benefits",
    "eligibility": "Short explanation of eligibility",
    "documents": "List of required documents",
    "advice": "Actionable instructions on how/where to apply"
  }
]`;

  if (!isGeminiConfigured || !genAI) {
    return JSON.stringify(getMockSchemes(profile));
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    // Sometimes Gemini wraps JSON in markdown blocks even when told not to. Let's clean it up.
    return text.replace(/```json/g, '').replace(/```/g, '').trim();
  } catch (error) {
    console.error('Gemini API Error for schemes, using fallback:', error);
    return JSON.stringify(getMockSchemes(profile));
  }
}

// Category classification helper
export async function classifyComplaintCategory(title: string, description: string): Promise<string> {
  const prompt = `Classify the following civic issue report into exactly one of these categories:
- Garbage
- Road Damage
- Water Leakage
- Electricity
- Drainage
- Street Light
- Public Safety
- Other

Issue Title: "${title}"
Issue Description: "${description}"

Respond with ONLY the category name. Do not add any punctuation, intro, or extra text.`;

  if (!isGeminiConfigured || !genAI) {
    return getMockClassification(title, description);
  }

  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    const result = await model.generateContent(prompt);
    const category = result.response.text().trim();
    
    // Validate output is one of the valid categories
    const validCategories = [
      'Garbage', 'Road Damage', 'Water Leakage', 'Electricity', 
      'Drainage', 'Street Light', 'Public Safety', 'Other'
    ];
    
    const matched = validCategories.find(c => c.toLowerCase() === category.toLowerCase());
    return matched || 'Other';
  } catch (error) {
    console.error('Gemini Classification Error, using mock:', error);
    return getMockClassification(title, description);
  }
}

// --- MOCK FALLBACK IMPLEMENTATIONS ---

function getMockChatResponse(prompt: string): string {
  const query = prompt.toLowerCase();
  
  if (query.includes('passport')) {
    return `### How to Apply for a Passport in India

Applying for a passport in India is a streamlined process managed by the **Consular, Passport and Visa (CPV) Division** of the Ministry of External Affairs. Here is the step-by-step guide:

#### 1. Register and Fill Application Online
* Go to the official **[Passport Seva Portal](https://www.passportindia.gov.in/)**.
* Register yourself and create a login ID.
* Log in and click on **"Apply for Fresh Passport/Re-issue of Passport"**.
* Fill out the form online or download the e-Form, fill it offline, and upload it.

#### 2. Pay Fees and Book Appointment
* Go to the **"View Saved/Submitted Applications"** screen.
* Click on the **"Pay and Schedule Appointment"** link.
* Payment is mandatory online (Credit/Debit Card, Net Banking, or SBI Challan).
* Select your preferred **Passport Seva Kendra (PSK)** or Post Office Passport Seva Kendra (POPSK) and book your slot.

#### 3. Required Documents (Bring Originals + Self-attested Copies)
* **Proof of Address:** Aadhaar Card, Electricity bill, Water bill, or Rent agreement.
* **Proof of Date of Birth:** Birth Certificate, PAN Card, Matriculation (10th) Certificate.
* **Non-ECR proof (if applicable):** 10th standard passing certificate.

#### 4. Visit the PSK / POPSK
* Reach the venue 15 minutes before your slot. Keep all documents ready.
* Your biometric data (fingerprints and photo) will be collected, and documents verified.

#### 5. Police Verification & Delivery
* A police officer will visit your registered address to verify your residency.
* Once the verification report is positive, your passport is printed and dispatched via **Speed Post** directly to your home.`;
  }
  
  if (query.includes('aadhaar') || query.includes('adhar')) {
    return `### How to Apply for Aadhaar / Update Aadhaar

Aadhaar is a 12-digit unique identity number issued by the **UIDAI** (Unique Identification Authority of India).

#### 1. Fresh Aadhaar Enrollment (Completely Free)
* **Step 1:** Locate an authorized Aadhaar Enrollment Centre near you using the UIDAI website.
* **Step 2:** Book an appointment online (optional, but saves time).
* **Step 3:** Visit the center with required identity proof and address proof documents.
* **Step 4:** Fill the enrollment form and submit. Your biometric details (iris scan, fingerprints, and photograph) will be captured.
* **Step 5:** Collect the acknowledgment slip containing the 14-digit Enrollment ID (EID).
* **Step 6:** Track status online. Once generated, download your **e-Aadhaar** online. The physical letter is sent by post.

#### 2. Required Documents
* **Proof of Identity (POI):** PAN Card, Passport, Voter ID, Driving License.
* **Proof of Address (POA):** Bank Statement, Electricity Bill, Water Bill, Aadhaar update letter.

#### 3. Update Existing Aadhaar
* Name, Address, Gender, and DOB can be updated online via **myAadhaar portal** if your mobile number is linked to Aadhaar.
* Biometrics (Photo, Fingerprints, Iris) and mobile number updates must be done by visiting an Aadhaar Centre.`;
  }

  if (query.includes('license') || query.includes('driving')) {
    return `### How to Obtain a Driving License (DL) in India

The process is divided into two phases: getting a **Learner's License** first, followed by the **Permanent Driving License**.

#### Phase 1: Obtain a Learner's License (LL)
1. **Apply Online:** Visit the **[Sarathi Parivahan Portal](https://sarathi.parivahan.gov.in/)** and select your state.
2. Click **"Apply for Learner License"** and fill out the details.
3. **Upload Documents:** Age proof (10th marksheet, PAN) and Address proof (Aadhaar, Voter ID).
4. **Pay Fee:** Pay the registration fee online (approx ₹150-₹300 depending on vehicle class).
5. **Take LL Test:** You can take the computer-based LL test online (in states with contactless services) or at the RTO. It checks basic traffic rules. Pass marks: generally 12 out of 15.

#### Phase 2: Apply for Permanent Driving License (DL)
1. You can apply for a permanent DL **30 days after** the issue date of your Learner's License (and within 6 months).
2. Go to the Sarathi Parivahan portal and select **"Apply for Driving License"**.
3. Book an appointment slot for the practical driving test at the RTO.
4. Visit the RTO with the vehicle of the class you applied for, perform the driving test in front of the RTO officer, and obtain approval.
5. Your physical driving license card will be sent to your address via post within 2-3 weeks.`;
  }

  if (query.includes('pan') || query.includes('permanent account number')) {
    return `### How to Apply for a PAN Card in India

The Permanent Account Number (PAN) is a 10-character alphanumeric identifier issued by the Income Tax Department.

#### 1. Online Application Portals
* Applications can be made online through either the **[NSDL (Protean) Website](https://www.tin-nsdl.com/)** or the **[UTIITSL Website](https://www.utiitsl.com/)**.
* Select **"Form 49A"** for Indian Citizens.

#### 2. Instant e-PAN (100% Free & Immediate)
* If you have a valid Aadhaar and a linked mobile number, you can get an instant e-PAN within 10 minutes.
* Go to the **Income Tax e-Filing Portal** and select **"Instant e-PAN"**.
* Enter Aadhaar, authenticate via OTP, and download your digital PAN card instantly.

#### 3. Required Documents for Standard PAN Card
* **Identity Proof:** Aadhaar Card, Passport, Voter ID.
* **Address Proof:** Aadhaar Card, Bank Statement, Utility bills.
* **Date of Birth Proof:** Matriculation certificate, Birth Certificate, Aadhaar.

#### 4. Fees
* **e-PAN (Digital Only):** Free of cost.
* **Physical Card (within India):** ₹107.
* **Physical Card (outside India):** ₹1,017.`;
  }

  return `### Greetings from Smart Bharat AI Assistant!

I can help you understand government services, application procedures, required documents, and eligibility requirements in India.

Here are a few quick topics you can ask me about:
* **"How do I apply for a fresh Passport?"**
* **"What are the documents needed for an Aadhaar card?"**
* **"How to register for a PAN card online?"**
* **"What is the eligibility for a Driving License?"**
* **"How to obtain a Birth Certificate?"**

Feel free to type your question, and I will guide you through the process, official links, and necessary documentation step-by-step!`;
}

function getMockSchemes(profile: { age: number; income: number; gender: string; occupation: string; state: string; education: string }) {
  const schemes = [];

  // Scheme 1: Income based / Farmer based / General
  if (profile.occupation.toLowerCase().includes('farm') || profile.occupation.toLowerCase().includes('agri')) {
    schemes.push({
      name: 'PM-KISAN Samman Nidhi',
      benefits: 'Direct income support of ₹6,000 per year in three equal installments of ₹2,000 directly into bank accounts.',
      eligibility: 'All landholding farmer families in India (with cultivable land). Excludes institutional landholders and tax payers.',
      documents: 'Aadhaar Card, Land ownership papers (Khata/Patta), Bank account details, Mobile number.',
      advice: 'Apply online on the PM-Kisan portal (pmkisan.gov.in) or visit the nearest Common Service Centre (CSC) or local agriculture office.'
    });
  } else if (profile.income <= 300000) {
    schemes.push({
      name: 'Pradhan Mantri Garib Kalyan Anna Yojana (PMGKAY)',
      benefits: 'Provision of 5kg free food grains (rice, wheat, or coarse grains) per person per month to priority households.',
      eligibility: 'Families holding Antyodaya Anna Yojana (AAY) or Priority Household (PHH) ration cards.',
      documents: 'Ration Card, Aadhaar Card, Income certificate, Residential proof.',
      advice: 'Approach your local Fair Price Shop (FPS) dealer or the local Food and Civil Supplies Department office to link Aadhaar with Ration Card.'
    });
  } else {
    schemes.push({
      name: 'Ayushman Bharat PM-JAY',
      benefits: 'Health insurance cover of up to ₹5 Lakh per family per year for secondary and tertiary care hospitalization.',
      eligibility: 'Families identified based on socio-economic deprivation criteria in rural and urban areas (SECC 2011 database).',
      documents: 'Aadhaar Card, Ration Card, PM-JAY letter, Government photo ID.',
      advice: 'Check eligibility on pmjay.gov.in. If eligible, visit any empanelled public or private hospital to get your Ayushman Gold Card.'
    });
  }

  // Scheme 2: Gender/Age based
  if (profile.gender.toLowerCase() === 'female') {
    schemes.push({
      name: 'Pradhan Mantri Matru Vandana Yojana (PMMVY)',
      benefits: 'Financial assistance of ₹5,000 in three installments for pregnant women and lactating mothers for the first living child.',
      eligibility: 'Pregnant Women and Lactating Mothers (PW&LM) who are not regular government/public sector employees.',
      documents: 'Aadhaar Card of mother & husband, MCP Card (Mother & Child Protection Card), Bank Passbook, Birth Certificate of child.',
      advice: 'Register at the local Anganwadi Centre (AWC) or healthcare facility. Application can also be submitted online at pmmvy-cas.nic.in.'
    });
  } else if (profile.age >= 60) {
    schemes.push({
      name: 'Indira Gandhi National Old Age Pension Scheme (IGNOAPS)',
      benefits: 'Monthly pension of ₹200 (age 60-79) or ₹500 (age 80+) from Central Govt, supplemented by State Government contributions.',
      eligibility: 'Indian citizens aged 60 years or above who belong to a household below the poverty line (BPL).',
      documents: 'Age proof, BPL Ration Card, Aadhaar Card, Passport photo, Bank account details.',
      advice: 'Obtain application form from local Gram Panchayat or Municipal office, fill it, attach proof of age/BPL status, and submit to the Block Development Officer (BDO).'
    });
  } else {
    schemes.push({
      name: 'Pradhan Mantri Mudra Yojana (PMMY)',
      benefits: 'Collateral-free loans up to ₹10 Lakhs for starting or expanding micro-business enterprises (Shishu: up to ₹50k, Kishor: up to ₹5L, Tarun: up to ₹10L).',
      eligibility: 'Non-farm, non-corporate micro/small enterprises led by Indian citizens (individuals, partnerships, proprietary firms).',
      documents: 'Business proposal, Proof of identity/address, Passport photos, Quotes for equipment purchase, Bank statement.',
      advice: 'Apply online on Udyam Mitra portal (udyammitra.in) or visit any commercial bank, regional rural bank, or cooperative bank near you.'
    });
  }

  // Scheme 3: Student / Youth based
  if (profile.education.toLowerCase().includes('student') || profile.education.toLowerCase().includes('graduate') || profile.age <= 25) {
    schemes.push({
      name: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY)',
      benefits: 'Free industry-relevant skill training, certification, and placement assistance. Cash rewards for certified candidates.',
      eligibility: 'Unemployed youth or school/college dropouts who have verifiable ID proof and bank accounts.',
      documents: 'Aadhaar Card, Voter ID, Bank account passbook, Educational qualification certificate (if any).',
      advice: 'Register on the Skill India Digital portal (skillindiadigital.gov.in) and choose a training course and partner center near you.'
    });
  } else {
    schemes.push({
      name: 'Pradhan Mantri Suraksha Bima Yojana (PMSBY)',
      benefits: 'Accidental death and full disability coverage of ₹2 Lakhs (partial disability: ₹1 Lakh) at an extremely low premium of ₹20/year.',
      eligibility: 'All Indian citizens aged 18 to 70 years having a savings bank account with auto-debit consent.',
      documents: 'Aadhaar Card, Bank account details, Form for auto-debit activation.',
      advice: 'Contact your savings bank branch or download the PMSBY application online, sign the auto-debit consent form, and submit it to your bank.'
    });
  }

  return schemes;
}

function getMockClassification(title: string, description: string): string {
  const content = (title + ' ' + description).toLowerCase();
  
  if (content.includes('trash') || content.includes('garbage') || content.includes('waste') || content.includes('dump') || content.includes('clean')) {
    return 'Garbage';
  }
  if (content.includes('pot') || content.includes('road') || content.includes('hole') || content.includes('street') || content.includes('asphalt') || content.includes('crack')) {
    return 'Road Damage';
  }
  if (content.includes('water') || content.includes('leak') || content.includes('pipe') || content.includes('sewer') || content.includes('flood')) {
    return 'Water Leakage';
  }
  if (content.includes('elect') || content.includes('power') || content.includes('wire') || content.includes('shock') || content.includes('transformer')) {
    return 'Electricity';
  }
  if (content.includes('drain') || content.includes('gutter') || content.includes('clog') || content.includes('sewage')) {
    return 'Drainage';
  }
  if (content.includes('light') || content.includes('dark') || content.includes('lamp') || content.includes('bulb')) {
    return 'Street Light';
  }
  if (content.includes('safety') || content.includes('crime') || content.includes('theft') || content.includes('police') || content.includes('guard') || content.includes('harass')) {
    return 'Public Safety';
  }
  return 'Other';
}
