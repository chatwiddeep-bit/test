// Translations for English and Marathi
export type Language = 'en' | 'mr';

export const translations = {
  en: {
    // App Title
    appName: 'HeartUnion',
    tagline: 'Find Your Perfect Match',
    
    // Navigation
    browse: 'Browse',
    createProfile: 'Create Profile',
    search: 'Search',
    myProfile: 'My Profile',
    settings: 'Settings',
    admin: 'Admin',
    
    // Auth
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    email: 'Email',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    phone: 'Phone Number',
    name: 'Full Name',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    registerNow: 'Register Now',
    loginNow: 'Login Now',
    
    // Profile
    personalInfo: 'Personal Information',
    dateOfBirth: 'Date of Birth',
    religion: 'Religion',
    caste: 'Caste',
    education: 'Education',
    occupation: 'Occupation',
    income: 'Annual Income',
    height: 'Height',
    maritalStatus: 'Marital Status',
    neverMarried: 'Never Married',
    divorced: 'Divorced',
    widowed: 'Widowed',
    
    // Address
    addressDetails: 'Address Details',
    district: 'District',
    selectDistrict: 'Select District',
    villageTown: 'Village/Town',
    fullAddress: 'Full Address',
    
    // Contact
    contactInfo: 'Contact Information',
    whatsapp: 'WhatsApp Number',
    aboutMe: 'About Me',
    partnerPreference: 'Partner Preference',
    
    // Hobbies & Family
    hobbiesFamily: 'Hobbies & Family',
    hobbies: 'Hobbies',
    addHobby: 'Add a hobby',
    familyMembers: 'Family Members',
    relation: 'Relation',
    father: 'Father',
    mother: 'Mother',
    brother: 'Brother',
    sister: 'Sister',
    addFamilyMember: 'Add Family Member',
    
    // Photos
    photos: 'Photos',
    addPhoto: 'Add Photo',
    photoLimit: 'You can add up to 3 photos',
    biodataImage: 'Biodata Image',
    uploadBiodata: 'Upload Biodata Image',
    
    // Actions
    next: 'Next',
    back: 'Back',
    submit: 'Submit',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    call: 'Call',
    
    // Status
    pending: 'Pending Approval',
    approved: 'Approved',
    rejected: 'Rejected',
    needsModification: 'Needs Modification',
    
    // Payment
    activateAccount: 'Activate Account',
    paymentRequired: 'Payment Required',
    viewFullProfile: 'View Full Profile',
    unlockContact: 'Unlock Contact Details',
    payNow: 'Pay Now',
    payViaUPI: 'Pay via UPI',
    sendScreenshot: 'Send Payment Screenshot',
    whatsappMessage: 'Send screenshot on WhatsApp',
    paymentInstructions: 'Scan QR code or use UPI ID to pay. After payment, send screenshot on WhatsApp for account activation.',
    accountLocked: 'Contact details locked. Activate your account to view.',
    
    // Filters
    all: 'All',
    groom: 'Groom',
    bride: 'Bride',
    filterByDistrict: 'Filter by District',
    
    // Messages
    profileCreated: 'Profile created successfully!',
    profileUpdated: 'Profile updated successfully!',
    profileDeleted: 'Profile deleted!',
    loginSuccess: 'Login successful!',
    registerSuccess: 'Registration successful!',
    errorOccurred: 'An error occurred',
    noProfiles: 'No profiles found',
    beFirst: 'Be the first to create a profile!',
    findMatch: 'Find Your Match',
    searchPlaceholder: 'Search by name, district, or occupation',
    noResults: 'No Results Found',
    tryDifferent: 'Try a different search term',
    loading: 'Loading...',
    years: 'yrs',
    
    // Admin
    dashboard: 'Dashboard',
    users: 'Users',
    profiles: 'Profiles',
    pendingApproval: 'Pending Approval',
    approve: 'Approve',
    reject: 'Reject',
    requestModification: 'Request Modification',
    markAsPaid: 'Mark as Paid',
    totalUsers: 'Total Users',
    paidUsers: 'Paid Users',
    totalProfiles: 'Total Profiles',
    pendingProfiles: 'Pending Profiles',
    approvedProfiles: 'Approved Profiles',
    createByEditor: 'Create Profile (Editor)',
    userManagement: 'User Management',
    profileManagement: 'Profile Management',
    
    // Language
    language: 'Language',
    english: 'English',
    marathi: 'Marathi',
  },
  mr: {
    // App Title
    appName: 'हार्ट युनियन',
    tagline: 'तुमचा योग्य जोडीदार शोधा',
    
    // Navigation
    browse: 'पहा',
    createProfile: 'प्रोफाइल तयार करा',
    search: 'शोधा',
    myProfile: 'माझी प्रोफाइल',
    settings: 'सेटिंग्ज',
    admin: 'ॲडमिन',
    
    // Auth
    login: 'लॉगिन',
    register: 'नोंदणी',
    logout: 'लॉगआउट',
    email: 'ईमेल',
    password: 'पासवर्ड',
    confirmPassword: 'पासवर्ड पुष्टी करा',
    phone: 'फोन नंबर',
    name: 'पूर्ण नाव',
    gender: 'लिंग',
    male: 'पुरुष',
    female: 'महिला',
    dontHaveAccount: 'खाते नाही?',
    alreadyHaveAccount: 'आधीच खाते आहे?',
    registerNow: 'आता नोंदणी करा',
    loginNow: 'आता लॉगिन करा',
    
    // Profile
    personalInfo: 'वैयक्तिक माहिती',
    dateOfBirth: 'जन्मतारीख',
    religion: 'धर्म',
    caste: 'जात',
    education: 'शिक्षण',
    occupation: 'व्यवसाय',
    income: 'वार्षिक उत्पन्न',
    height: 'उंची',
    maritalStatus: 'वैवाहिक स्थिती',
    neverMarried: 'अविवाहित',
    divorced: 'घटस्फोटित',
    widowed: 'विधवा/विधुर',
    
    // Address
    addressDetails: 'पत्ता तपशील',
    district: 'जिल्हा',
    selectDistrict: 'जिल्हा निवडा',
    villageTown: 'गाव/शहर',
    fullAddress: 'पूर्ण पत्ता',
    
    // Contact
    contactInfo: 'संपर्क माहिती',
    whatsapp: 'व्हॉट्सॲप नंबर',
    aboutMe: 'माझ्याबद्दल',
    partnerPreference: 'जोडीदार पसंती',
    
    // Hobbies & Family
    hobbiesFamily: 'छंद आणि कुटुंब',
    hobbies: 'छंद',
    addHobby: 'छंद जोडा',
    familyMembers: 'कुटुंबातील सदस्य',
    relation: 'नाते',
    father: 'वडील',
    mother: 'आई',
    brother: 'भाऊ',
    sister: 'बहीण',
    addFamilyMember: 'कुटुंबातील सदस्य जोडा',
    
    // Photos
    photos: 'फोटो',
    addPhoto: 'फोटो जोडा',
    photoLimit: 'तुम्ही ३ फोटो जोडू शकता',
    biodataImage: 'बायोडाटा फोटो',
    uploadBiodata: 'बायोडाटा फोटो अपलोड करा',
    
    // Actions
    next: 'पुढे',
    back: 'मागे',
    submit: 'सबमिट करा',
    save: 'जतन करा',
    cancel: 'रद्द करा',
    delete: 'हटवा',
    edit: 'संपादित करा',
    call: 'कॉल करा',
    
    // Status
    pending: 'मंजुरी प्रलंबित',
    approved: 'मंजूर',
    rejected: 'नाकारले',
    needsModification: 'बदल आवश्यक',
    
    // Payment
    activateAccount: 'खाते सक्रिय करा',
    paymentRequired: 'पेमेंट आवश्यक',
    viewFullProfile: 'पूर्ण प्रोफाइल पहा',
    unlockContact: 'संपर्क तपशील अनलॉक करा',
    payNow: 'आता पेमेंट करा',
    payViaUPI: 'UPI द्वारे पेमेंट करा',
    sendScreenshot: 'पेमेंट स्क्रीनशॉट पाठवा',
    whatsappMessage: 'व्हॉट्सॲपवर स्क्रीनशॉट पाठवा',
    paymentInstructions: 'QR कोड स्कॅन करा किंवा UPI ID वापरा. पेमेंट केल्यानंतर, खाते सक्रिय करण्यासाठी व्हॉट्सॲपवर स्क्रीनशॉट पाठवा.',
    accountLocked: 'संपर्क तपशील लॉक आहेत. पाहण्यासाठी खाते सक्रिय करा.',
    
    // Filters
    all: 'सर्व',
    groom: 'वर',
    bride: 'वधू',
    filterByDistrict: 'जिल्ह्यानुसार फिल्टर करा',
    
    // Messages
    profileCreated: 'प्रोफाइल यशस्वीरित्या तयार केली!',
    profileUpdated: 'प्रोफाइल यशस्वीरित्या अपडेट केली!',
    profileDeleted: 'प्रोफाइल हटवली!',
    loginSuccess: 'लॉगिन यशस्वी!',
    registerSuccess: 'नोंदणी यशस्वी!',
    errorOccurred: 'त्रुटी आली',
    noProfiles: 'प्रोफाइल सापडल्या नाहीत',
    beFirst: 'पहिली प्रोफाइल तयार करा!',
    findMatch: 'तुमचा जोडीदार शोधा',
    searchPlaceholder: 'नाव, जिल्हा किंवा व्यवसायाने शोधा',
    noResults: 'निकाल सापडले नाहीत',
    tryDifferent: 'वेगळा शोध शब्द वापरा',
    loading: 'लोड होत आहे...',
    years: 'वर्षे',
    
    // Admin
    dashboard: 'डॅशबोर्ड',
    users: 'वापरकर्ते',
    profiles: 'प्रोफाइल्स',
    pendingApproval: 'मंजुरी प्रलंबित',
    approve: 'मंजूर करा',
    reject: 'नाकारा',
    requestModification: 'बदल विनंती',
    markAsPaid: 'पेड म्हणून चिन्हांकित करा',
    totalUsers: 'एकूण वापरकर्ते',
    paidUsers: 'पेड वापरकर्ते',
    totalProfiles: 'एकूण प्रोफाइल्स',
    pendingProfiles: 'प्रलंबित प्रोफाइल्स',
    approvedProfiles: 'मंजूर प्रोफाइल्स',
    createByEditor: 'प्रोफाइल तयार करा (एडिटर)',
    userManagement: 'वापरकर्ता व्यवस्थापन',
    profileManagement: 'प्रोफाइल व्यवस्थापन',
    
    // Language
    language: 'भाषा',
    english: 'इंग्रजी',
    marathi: 'मराठी',
  }
};

export const getTranslation = (lang: Language) => translations[lang];
