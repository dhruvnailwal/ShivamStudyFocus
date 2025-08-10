import React, { useState, useEffect, useRef, useCallback } from 'react';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInAnonymously } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import FlipClockTimer from './components/FlipClockTimer.js';
import TopicList from './components/TopicList';
import './App.css';


// =========================================================================
//                               Data & Constants
// =========================================================================

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID
};

const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const SYLLABUS_DATA_PARALLEL = [
    {
        group: 'Group 1: Foundational Programming & OOP',
        id: 'group-1',
        topics: [
            { id: 'w1_t1', name: 'Week 1: Python Basics' },
            { id: 'w1_t2', name: 'Week 1: Operators, If-Else & Loops' },
            { id: 'w1_t3', name: 'Week 1: Strings' },
            { id: 'w1_t4', name: 'Week 1: Time Complexity' },
            { id: 'w2_t1', name: 'Week 2: Lists' },
            { id: 'w2_t2', name: 'Week 2: Tuples, Sets & Dictionaries' },
            { id: 'w2_t3', name: 'Week 2: Functions' },
            { id: 'w3_t1', name: 'Week 3: Classes & Objects' },
            { id: 'w3_t2', name: 'Week 3: Encapsulation & Static Keyword' },
            { id: 'w3_t3', name: 'Week 3: Inheritance & Polymorphism' },
            { id: 'w3_t4', name: 'Week 3: OOP Project' },
            { id: 'w4_t1', name: 'Week 4: File Handling' },
            { id: 'w4_t2', name: 'Week 4: Exception Handling' },
            { id: 'w4_t3', name: 'Week 4: Decorators & Namespaces' },
            { id: 'w4_t4', name: 'Week 4: Resume Building & GUI Dev' },
        ],
    },
    {
        group: 'Group 2: Data Manipulation & Analysis Tools',
        id: 'group-2',
        topics: [
            { id: 'w5_t1', name: 'Week 5: Numpy Fundamentals' },
            { id: 'w5_t2', name: 'Week 5: Advanced Numpy' },
            { id: 'w6_t1', name: 'Week 6: Pandas Series & DataFrame' },
            { id: 'w6_t2', name: 'Week 6: Important DataFrame Methods' },
            { id: 'w7_t1', name: 'Week 7: GroupBy Object' },
            { id: 'w7_t2', name: 'Week 7: Merging, Joining & Concatenating' },
            { id: 'w8_t1', name: 'Week 8: MultiIndex DataFrames' },
            { id: 'w8_t2', name: 'Week 8: Vectorized String Ops & Datetime' },
            { id: 'w9_t1', name: 'Week 9: Matplotlib' },
            { id: 'w9_t2', name: 'Week 9: Advanced Matplotlib' },
            { id: 'w9_t3', name: 'Week 9: Plotly' },
            { id: 'w10_t2', name: 'Week 10: SQL Basics: DML, DDL' },
            { id: 'w11_t1', name: 'Week 11: SQL Joins, Window Functions' },
            { id: 'w11_t2', name: 'Week 11: Git & GitHub' },
        ],
    },
    {
        group: 'Group 3: Statistical & Mathematical Concepts',
        id: 'group-3',
        topics: [
            { id: 'w10_t1', name: 'Week 10: EDA & Data Preprocessing' },
            { id: 'w12_t1', name: 'Week 12: Descriptive Statistics & Probability' },
            { id: 'w12_t2', name: 'Week 12: Hypothesis Testing' },
            { id: 'w12_t3', name: 'Week 12: Linear Algebra' },
        ],
    },
    {
        group: 'Group 4: Machine Learning & MLOps',
        id: 'group-4',
        topics: [
            { id: 'w13_t1', name: 'Week 13-16: Simple & Multiple Linear Regression' },
            { id: 'w13_t2', name: 'Week 13-16: Gradient Descent' },
            { id: 'w13_t3', name: 'Week 13-16: Regression Analysis' },
            { id: 'w13_t4', name: 'Week 13-16: Feature Selection & Regularization' },
            { id: 'w17_t1', name: 'Week 17-20: K-Nearest Neighbors (KNN)' },
            { id: 'w17_t2', name: 'Week 17-20: PCA' },
            { id: 'w17_t3', name: 'Week 17-20: Model Evaluation & Selection' },
            { id: 'w17_t4', name: 'Week 17-20: Naive Bayes' },
            { id: 'w17_t5', name: 'Week 17-20: Logistic Regression' },
            { id: 'w21_t1', name: 'Week 21-25: Support Vector Machines (SVM)' },
            { id: 'w21_t2', name: 'Week 21-25: Decision Trees' },
            { id: 'w21_t3', name: 'Week 21-25: Ensemble Methods' },
            { id: 'w21_t4', name: 'Week 21-25: Gradient Boosting' },
            { id: 'w21_t5', name: 'Week 21-25: MLOps & Deployment' },
        ],
    },
];

const QUOTES = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
    { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
    { text: "The more that you read, the more things you will know. The more that you learn, the more places you'll go.", author: "Dr. Seuss" },
    { text: "Live as if you were to die tomorrow. Learn as if you were to live forever.", author: "Mahatma Gandhi" },
    { text: "Education is the most powerful weapon which you can use to change the world.", author: "Nelson Mandela" },
    { text: "Strive for progress, not perfection.", author: "Unknown" },
];

// =========================================================================
//                         Helper Components & Icons
// =========================================================================

const Select = ({ options, value, onChange, theme }) => (
    <select
        className={`p-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200
                        ${theme === 'dark' ? 'bg-slate-700 border-slate-600 text-white' : 'bg-white border-gray-300 text-slate-800'}`}
        value={value}
        onChange={onChange}
    >
        {options.map(option => (<option key={option.value} value={option.value}>{option.label}</option>))}
    </select>
);

const PieChart = ({ completed, inProgress }) => {
    const C = 2 * Math.PI * 50;
    const completedDash = C * (completed / 100);
    const inProgressDash = C * (inProgress / 100);
    return (
        <svg viewBox="0 0 120 120" className="w-24 h-24 sm:w-32 sm:h-32 -rotate-90">
            <circle className="text-gray-200 dark:text-gray-700" stroke="currentColor" strokeWidth="20" fill="transparent" r="50" cx="60" cy="60" />
            <circle
                className="text-green-500" stroke="currentColor" strokeWidth="20"
                strokeDasharray={`${completedDash} ${C - completedDash}`} fill="transparent" r="50" cx="60" cy="60"
            />
            <circle
                className="text-yellow-400" stroke="currentColor" strokeWidth="20"
                strokeDasharray={`${inProgressDash} ${C - inProgressDash}`} strokeDashoffset={-completedDash} fill="transparent"
                r="50" cx="60" cy="60"
            />
        </svg>
    );
};

// Icon components
const SparkleIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5A.75.75 0 0110 2zM3.5 10a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM15.75 9.25a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5h-1.5zM10 15.75a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0v-1.5a.75.75 0 01.75-.75zM5.558 4.25a.75.75 0 000 1.06l1.06 1.06a.75.75 0 001.06-1.06L6.618 4.25a.75.75 0 00-1.06 0zM14.442 14.75a.75.75 0 000-1.06l-1.06-1.06a.75.75 0 00-1.06 1.06l1.06 1.06a.75.75 0 001.06 0z" /></svg>);
const BriefcaseIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 2a3 3 0 00-3 3v2H5a2 2 0 00-2 2v7a2 2 0 002 2h10a2 2 0 002-2v-7a2 2 0 00-2-2h-2V5a3 3 0 00-3-3zM7 5a3 3 0 016 0v2H7V5z" clipRule="evenodd" /></svg>);
const SunIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2a8 8 0 100 16 8 8 0 000-16zM10 15a5 5 0 110-10 5 5 0 010 10z"/></svg>);
const MoonIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.293 13.707a8 8 0 11-10.586-10.586 7 7 0 0010.586 10.586z"/></svg>);
const Info = () => (<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-info"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>);

// =========================================================================
//                   Custom Hooks & Utility Functions
// =========================================================================
// Add this with your other useState declarations
const useFirebase = () => {
    const [userId, setUserId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUserId(user.uid);
            } else {
                try {
                    await signInAnonymously(auth);
                    setUserId(auth.currentUser.uid);
                } catch (e) {
                    console.error("Firebase sign-in failed:", e);
                    setError(`Failed to sign in: ${e.message}`);
                }
            }
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    return { userId, loading, error };
};


const useProgress = (userId) => {
    const [progressState, setProgressState] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const appId = 'dsmp-tracker-local';

    useEffect(() => {
        if (!userId) {
            setLoading(false);
            return;
        }

        const docRef = doc(db, `artifacts/${appId}/users/${userId}/progress`, 'dsmp-progress');

        const unsubscribe = onSnapshot(docRef, (docSnap) => {
            if (docSnap.exists()) {
                setProgressState(docSnap.data());
            } else {
                const initialProgress = SYLLABUS_DATA_PARALLEL.flatMap(g => g.topics).reduce((acc, topic) => {
                    acc[topic.id] = { status: 'Not Started', notes: '', lastRevised: null };
                    return acc;
                }, {});
                const initialData = {
                    topics: initialProgress,
                    pomodoroCount: 0,
                    badges: { focusedLearner: 0, moduleMaster: [], studyStreak: 0 },
                    pomodoroSessions: [],
                    lastPomodoroDate: null,
                    progressHistory: [],
                    revisionTopics: [],
                    studyInsights: {},
                    targetDate: '',
                    targetGroup: 'all',
                    weeklyPlan: null,
                    reflectionEntries: [],
                    pomodoroSettings: { workTime: 1500, shortBreakTime: 300, longBreakTime: 900 }
                };
                setProgressState(initialData);
                setDoc(docRef, initialData, { merge: true });
            }
            setLoading(false);
        }, (err) => {
            console.error("Error fetching progress:", err);
            setError(`Error fetching progress: ${err.message}`);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userId, appId]);

    const updateProgress = useCallback(async (updates) => {
        if (!userId) return;
        const docRef = doc(db, `artifacts/${appId}/users/${userId}/progress`, 'dsmp-progress');
        try {
            await setDoc(docRef, updates, { merge: true });
        } catch (e) {
            console.error("Failed to update progress:", e);
        }
    }, [userId, appId]);

    return { progressState, loading, error, updateProgress };
};

// Utility function to call the Gemini API
const callGeminiAPI = async (prompt, title, setLoading, setContent, setError) => {
    setLoading(true);
    setError(null);
    setContent({ title, content: '' });

    try {
        const payload = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
        const apiKey = GEMINI_API_KEY;
        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`;

        let response;
        let result;
        let retries = 0;
        const maxRetries = 5;
        let delay = 1000;

        while (retries < maxRetries) {
            try {
                response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (response.status === 429) {
                    retries++;
                    const currentDelay = delay;
                    await new Promise(res => setTimeout(res, currentDelay));
                    delay *= 2;
                    continue;
                }

                if (!response.ok) {
                    throw new Error(`API error: ${response.statusText} (Status: ${response.status})`);
                }

                result = await response.json();
                break;

            } catch (e) {
                if (retries < maxRetries - 1) {
                    retries++;
                    const currentDelay = delay;
                    await new Promise(res => setTimeout(res, currentDelay));
                    delay *= 2;
                } else {
                    throw e;
                }
            }
        }

        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (text) {
            setContent({ title, content: text });
        } else {
            throw new Error("Could not retrieve a response from the API.");
        }
    } catch (e) {
        console.error("Error calling Gemini API:", e);
        setError(e.message);
    } finally {
        setLoading(false);
    }
};

// =========================================================================
//                            The Main App Component
// =========================================================================

const App = () => {
    const { userId, loading: firebaseLoading, error: firebaseError } = useFirebase();
    const { progressState, loading: progressLoading, error: progressError, updateProgress } = useProgress(userId);

    const [toast, setToast] = useState({ message: '', visible: false });
    const showToast = useCallback((message) => {
        setToast({ message, visible: true });
        setTimeout(() => setToast({ message: '', visible: false }), 3000);
    }, []);
    const [showFullscreenTimer, setShowFullscreenTimer] = useState(false);
    const [uiState, setUiState] = useState({
        showGeminiModal: false,
        showBadgeDialog: false,
        showEODModal: false,
        showReflectionModal: false,
        showAllReflectionsModal: false,
        searchQuery: '',
        filter: 'all',
        expandedGroups: [],
        expandedTopic: null,
        badgeDialogContent: { title: '', message: '', type: '', quote: '' },
        eodModalContent: { summary: '', quote: {} },
        reflectionEntry: { whatWorked: '', whatDidnt: '', tomorrow: '' }
    });

    const [geminiState, setGeminiState] = useState({ loading: false, error: null, content: { title: '', content: '' } });
    const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
    }, [theme]);

    const toggleTheme = useCallback(() => {
        setTheme(prevTheme => {
            const newTheme = prevTheme === 'light' ? 'dark' : 'light';
            localStorage.setItem('theme', newTheme);
            return newTheme;
        });
    }, []);

    const handleToggleGroup = useCallback((groupId) => {
        setUiState(prev => ({
            ...prev,
            expandedGroups: prev.expandedGroups.includes(groupId)
                ? prev.expandedGroups.filter(id => id !== groupId)
                : [...prev.expandedGroups, groupId]
        }));
    }, []);

    const handleSaveReflection = useCallback(async () => {
        const newReflection = { ...uiState.reflectionEntry, date: new Date().toISOString() };
        const newEntries = [...(progressState?.reflectionEntries || []), newReflection];
        await updateProgress({ reflectionEntries: newEntries });
        setUiState(prev => ({ ...prev, reflectionEntry: { whatWorked: '', whatDidnt: '', tomorrow: '' }, showReflectionModal: false }));
        showToast('Reflection saved!');
    }, [uiState.reflectionEntry, progressState?.reflectionEntries, updateProgress, showToast]);

    const handleEndOfDaySummary = useCallback(() => {
        if (!progressState) return;
        const { topics } = progressState;
        const totalTopics = SYLLABUS_DATA_PARALLEL.flatMap(g => g.topics).length;
        const completedTopics = Object.values(topics).filter(p => p.status === 'Completed').length;
        
        const dailySummaryContent = `You have completed ${completedTopics} out of ${totalTopics} topics overall.\n\nGroup-by-Group Progress:\n`;
        const groupProgress = SYLLABUS_DATA_PARALLEL.map(group => {
            const completedInGroup = group.topics.filter(topic => topics[topic.id]?.status === 'Completed').length;
            const totalInGroup = group.topics.length;
            return `• ${group.group}: ${completedInGroup} / ${totalInGroup} topics completed.`;
        }).join('\n');
        const randomIndex = Math.floor(Math.random() * QUOTES.length);
        setUiState(prev => ({ ...prev, eodModalContent: { summary: dailySummaryContent + groupProgress, quote: QUOTES[randomIndex] }, showEODModal: true }));
    }, [progressState]);

    const handleCallGemini = useCallback(async (prompt, title) => {
        setUiState(prev => ({ ...prev, showGeminiModal: true }));
        setGeminiState({ loading: true, error: null, content: { title, content: '' } });
        await callGeminiAPI(prompt, title,
            (loading) => setGeminiState(prev => ({ ...prev, loading })),
            (content) => setGeminiState(prev => ({ ...prev, content })),
            (error) => setGeminiState(prev => ({ ...prev, error }))
        );
    }, []);

    const handleGenerateStudyPlan = useCallback((topicName) => handleCallGemini(
        `Create a detailed one-day study plan for the data science topic: "${topicName}". Include a brief overview, key concepts, a hands-on activity, and resources to review. Format the response with markdown.`,
        `Study Plan for ${topicName}`
    ), [handleCallGemini]);

    const handleGenerateInterviewQuestions = useCallback((topicName) => handleCallGemini(
        `Generate 5 common data science interview questions for the topic: "${topicName}". Provide a short and concise sample answer for each. Format the response with markdown.`,
        `Interview Questions for ${topicName}`
    ), [handleCallGemini]);

    const handleGenerateProjectIdeas = useCallback((groupName) => handleCallGemini(
        `Generate 3 practical project ideas for a portfolio based on the data science topics in the group: "${groupName}". For each idea, provide a brief description and suggest the main skills required.`,
        `Project Ideas for ${groupName}`
    ), [handleCallGemini]);

const handleStartPomodoroFullscreen = useCallback(() => {
  setShowFullscreenTimer(true);
  showToast('Launching fullscreen focus mode! 🍅');
}, [showToast]);

const handleExitFullscreen = useCallback(() => {
  setShowFullscreenTimer(false);
  showToast('Focus session ended. Great work!');
}, [showToast]);

    // ADD THE KEYBOARD EFFECT HERE - AFTER the handler functions
    useEffect(() => {
      const handleKeyPress = (event) => {
          // Press 'F' to start fullscreen timer
          if (event.key === 'f' || event.key === 'F') {
              if (!showFullscreenTimer && event.ctrlKey) {
                  event.preventDefault();
                  handleStartPomodoroFullscreen();
              }
          }
          // Press 'Escape' to exit fullscreen
          if (event.key === 'Escape' && showFullscreenTimer) {
              handleExitFullscreen();
          }
      };

      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
  }, [showFullscreenTimer, handleStartPomodoroFullscreen, handleExitFullscreen]);



    if (firebaseLoading || progressLoading || !progressState) {
        return (
            <div className={`flex items-center justify-center min-h-screen ${theme === 'dark' ? 'bg-slate-900' : 'bg-gray-100'}`}>
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-indigo-500"></div>
                <p className={`ml-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>Loading your progress...</p>
            </div>
        );
    }

    if (firebaseError || progressError) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-red-100 text-red-700 p-4">
                <p>Error: {firebaseError || progressError}</p>
            </div>
        );
    }
    
    const { topics, badges, reflectionEntries } = progressState;

    const totalTopics = SYLLABUS_DATA_PARALLEL.flatMap(g => g.topics).length;
    const completedTopics = Object.values(topics).filter(p => p.status === 'Completed').length;
    const inProgressTopics = Object.values(topics).filter(p => p.status === 'In Progress').length;
    const notStartedTopics = totalTopics - completedTopics - inProgressTopics;
    const progressPercentage = totalTopics > 0 ? (completedTopics / totalTopics) * 100 : 0;
    const pieChartData = {
        completed: (completedTopics / totalTopics) * 100 || 0,
        inProgress: (inProgressTopics / totalTopics) * 100 || 0,
    };

    let nextUpTopic = 'All topics complete!';
    for (const group of SYLLABUS_DATA_PARALLEL) {
        for (const topic of group.topics) {
            if (!topics[topic.id] || topics[topic.id].status === 'Not Started') {
                nextUpTopic = topic.name;
                break;
            }
        }
        if (nextUpTopic !== 'All topics complete!') break;
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': return 'bg-green-100 text-green-700';
            case 'In Progress': return 'bg-yellow-100 text-yellow-700';
            case 'Not Started': return 'bg-gray-100 text-gray-700';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const statusOptions = [
        { value: 'Not Started', label: 'Not Started' },
        { value: 'In Progress', label: 'In Progress' },
        { value: 'Completed', label: 'Completed' },
    ];

    const filterOptions = [
        { value: 'all', label: 'All' },
        { value: 'not-started', label: 'Not Started' },
        { value: 'in-progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' },
    ];

    return (
        <div className={`min-h-screen font-sans p-4 sm:p-8 flex flex-col items-center ${theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-800'}`}>
            {/* Gemini Modal */}
            {uiState.showGeminiModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 w-full max-w-2xl mx-auto overflow-y-auto max-h-[90vh]">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">{geminiState.content.title} ✨</h2>
                        {geminiState.loading ? (
                            <div className="flex items-center justify-center py-8">
                                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-indigo-500"></div>
                                <p className="ml-4 text-gray-700 dark:text-gray-300">Generating content...</p>
                            </div>
                        ) : geminiState.error ? (
                            <div className="bg-red-100 text-red-700 p-4 rounded-lg"><p>{geminiState.error}</p></div>
                        ) : (
                            <div className="prose max-w-none text-gray-700 dark:text-gray-300">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {geminiState.content.content}
                                </ReactMarkdown>
                            </div>
                        )}
                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setUiState(prev => ({ ...prev, showGeminiModal: false }))}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold shadow hover:bg-indigo-700 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Badge Dialog */}
            {uiState.showBadgeDialog && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 w-full max-w-sm mx-4 text-center">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">{uiState.badgeDialogContent.title}</h2>
                        <p className="text-gray-600 dark:text-gray-300 mb-6">{uiState.badgeDialogContent.message}</p>
                        {uiState.badgeDialogContent.quote && (
                            <div className="bg-gray-100 dark:bg-slate-700 rounded-lg p-4 mb-6">
                                <p className="italic text-gray-700 dark:text-gray-300 text-sm">{uiState.badgeDialogContent.quote}</p>
                            </div>
                        )}
                        <button
                            onClick={() => setUiState(prev => ({ ...prev, showBadgeDialog: false }))}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold shadow hover:bg-indigo-700 transition-colors"
                        >
                            Awesome!
                        </button>
                    </div>
                </div>
            )}

            {/* End of Day Summary Modal */}
            {uiState.showEODModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 w-full max-w-md mx-auto">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">End-of-Day Summary</h2>
                        <div className="prose max-w-none text-gray-700 dark:text-gray-300">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {uiState.eodModalContent.summary}
                            </ReactMarkdown>
                        </div>
                        <div className="mt-6 bg-gray-100 dark:bg-slate-700 rounded-lg p-4">
                            <p className="italic text-gray-700 dark:text-gray-300 text-sm">"{uiState.eodModalContent.quote.text}" - {uiState.eodModalContent.quote.author || 'Unknown'}</p>
                        </div>
                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setUiState(prev => ({ ...prev, showEODModal: false }))}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold shadow hover:bg-indigo-700 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Daily Reflection Modal */}
            {uiState.showReflectionModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 w-full max-w-2xl mx-auto overflow-y-auto max-h-[90vh]">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Daily Reflection</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">What worked well today?</label>
                                <textarea
                                    className="w-full h-24 p-2 border border-gray-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200 bg-white dark:bg-slate-700 text-slate-800 dark:text-white"
                                    placeholder="e.g., 'I was able to focus for two Pomodoro sessions.'"
                                    value={uiState.reflectionEntry.whatWorked}
                                    onChange={(e) => setUiState(prev => ({ ...prev, reflectionEntry: { ...prev.reflectionEntry, whatWorked: e.target.value } }))}
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">What didn't work?</label>
                                <textarea
                                    className="w-full h-24 p-2 border border-gray-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200 bg-white dark:bg-slate-700 text-slate-800 dark:text-white"
                                    placeholder="e.g., 'Got distracted by social media during my break.'"
                                    value={uiState.reflectionEntry.whatDidnt}
                                    onChange={(e) => setUiState(prev => ({ ...prev, reflectionEntry: { ...prev.reflectionEntry, whatDidnt: e.target.value } }))}
                                ></textarea>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">What will you do differently tomorrow?</label>
                                <textarea
                                    className="w-full h-24 p-2 border border-gray-300 dark:border-slate-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors duration-200 bg-white dark:bg-slate-700 text-slate-800 dark:text-white"
                                    placeholder="e.g., 'Will mute my phone during my work sessions.'"
                                    value={uiState.reflectionEntry.tomorrow}
                                    onChange={(e) => setUiState(prev => ({ ...prev, reflectionEntry: { ...prev.reflectionEntry, tomorrow: e.target.value } }))}
                                ></textarea>
                            </div>
                        </div>
                        <div className="mt-6 flex justify-end space-x-2">
                            <button
                                onClick={() => setUiState(prev => ({ ...prev, showReflectionModal: false }))}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-slate-700 rounded-md hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveReflection}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 transition-colors"
                            >
                                Save Reflection
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* All Reflections Modal */}
            {uiState.showAllReflectionsModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-8 w-full max-w-2xl mx-auto overflow-y-auto max-h-[90vh]">
                        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Your Reflections History</h2>
                        {reflectionEntries.length === 0 ? (
                            <p className="text-gray-700 dark:text-gray-300">You have no saved reflections yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {reflectionEntries.map((entry, index) => (
                                    <div key={index} className="bg-gray-100 dark:bg-slate-700 p-4 rounded-lg shadow-inner">
                                        <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 mb-2">
                                            {new Date(entry.date).toLocaleDateString()}
                                        </h3>
                                        <p className="text-gray-700 dark:text-gray-300 text-sm">
                                            **What worked:** {entry.whatWorked}
                                        </p>
                                        <p className="text-gray-700 dark:text-gray-300 text-sm">
                                            **What didn't:** {entry.whatDidnt}
                                        </p>
                                        <p className="text-gray-700 dark:text-gray-300 text-sm">
                                            **Tomorrow:** {entry.tomorrow}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="mt-6 text-center">
                            <button
                                onClick={() => setUiState(prev => ({ ...prev, showAllReflectionsModal: false }))}
                                className="px-6 py-2 bg-indigo-600 text-white rounded-lg font-semibold shadow hover:bg-indigo-700 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Notification */}
            {toast.visible && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white py-2 px-4 rounded-lg shadow-xl animate-fade-in-out">
                    {toast.message}
                </div>
            )}

            <div className="w-full max-w-4xl">
                {/* Header Section */}
                <header className="bg-white dark:bg-slate-800 rounded-xl shadow-lg p-6 mb-8 border border-gray-200 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-4">
                        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">DSMP 2.0 Syllabus Tracker</h1>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-full text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
                            >
                                {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                            </button>
                            <button
                                onClick={handleEndOfDaySummary}
                                className="px-4 py-2 bg-indigo-500 text-white rounded-lg font-semibold shadow hover:bg-indigo-600 transition-colors"
                            >
                                End Day
                            </button>
                            <button
                                onClick={() => setUiState(prev => ({ ...prev, showReflectionModal: true }))}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold shadow hover:bg-blue-600 transition-colors"
                            >
                                Reflect
                            </button>
                            <button
                                onClick={() => setUiState(prev => ({ ...prev, showAllReflectionsModal: true }))}
                                className="px-4 py-2 bg-gray-500 text-white rounded-lg font-semibold shadow hover:bg-gray-600 transition-colors"
                            >
                                View Reflections
                            </button>
                        </div>
                    </div>
                    <p className="text-center text-gray-500 dark:text-gray-400 mb-6">Track your progress and stay consistent with your studies.</p>

                    {/* Flip Clock Timer Section */}

                  {/* Pomodoro Timer Section - Conditional Rendering */}
{showFullscreenTimer ? (
  <FlipClockTimer
    progressData={progressState}
    updateProgress={updateProgress}
    showToast={showToast}
    setBadgeDialogContent={(content) => setUiState(prev => ({ ...prev, badgeDialogContent: content, showBadgeDialog: true }))}
    setShowBadgeDialog={(visible) => setUiState(prev => ({ ...prev, showBadgeDialog: visible }))}
    QUOTES={QUOTES}
    isFullscreen={true}
    onExitFullscreen={handleExitFullscreen}
  />
) : (
  <div className="pomodoro-launch-section mb-8">
    {/* NO TIMER PREVIEW - Only the launch button and stats */}
    
    {/* Fullscreen Launch Button */}
    <div className="text-center">
      <button
        onClick={handleStartPomodoroFullscreen}
        className="group relative px-12 py-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-xl hover:from-indigo-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-2xl hover:shadow-3xl"
      >
        <span className="flex items-center justify-center gap-4">
          🍅 Start Focus Session
          <svg className="w-6 h-6 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </span>
      </button>
      
      <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
        Launch fullscreen focus mode for distraction-free studying
      </p>
    </div>
    
    {/* Quick Stats Below Button */}
    <div className="flex justify-center mt-8 space-x-8 text-center">
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md">
        <div className="font-bold text-2xl text-indigo-600 dark:text-indigo-400">{progressState?.pomodoroCount || 0}</div>
        <div className="text-sm text-gray-600 dark:text-gray-400">Sessions Today</div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md">
        <div className="font-bold text-2xl text-orange-600 dark:text-orange-400">{progressState?.badges?.studyStreak || 0}</div>
        <div className="text-sm text-gray-600 dark:text-gray-400">Day Streak</div>
      </div>
      <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-md">
        <div className="font-bold text-2xl text-green-600 dark:text-green-400">{JSON.parse(localStorage.getItem('pomodoroLogs') || '[]').length}</div>
        <div className="text-sm text-gray-600 dark:text-gray-400">Total Sessions</div>
      </div>
    </div>
  </div>
)}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
                        <div className="bg-indigo-50 dark:bg-indigo-900 rounded-xl shadow-md p-4 border border-indigo-200 dark:border-indigo-700">
                            <h3 className="text-lg font-semibold text-indigo-800 dark:text-indigo-200 mb-2 flex items-center justify-between">
                                <span className="flex items-center group relative">
                                    Study Streak 🔥
                                    <span className="ml-1 text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300 cursor-help transition-colors">
                                        <Info />
                                    </span>
                                    <span className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-max p-2 text-xs text-white bg-gray-800 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                                        Your streak for completing a Pomodoro session on consecutive days.
                                    </span>
                                </span>
                            </h3>
                            <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{badges.studyStreak}</p>
                        </div>
                        <div className="bg-white dark:bg-slate-700 rounded-xl shadow-md p-4 border border-gray-200 dark:border-slate-600">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Next Up</h3>
                            <p className="text-md text-gray-600 dark:text-gray-300 font-medium">{nextUpTopic}</p>
                        </div>
                        <div className="bg-white dark:bg-slate-700 rounded-xl shadow-md p-4 border border-gray-200 dark:border-slate-600">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-2">Pomodoro Count</h3>
                            <p className="text-3xl font-bold text-slate-800 dark:text-white">{progressState?.pomodoroCount || 0}</p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between space-y-4 sm:space-y-0 sm:space-x-8 my-8">
                        <div className="flex-1 flex flex-col items-center">
                            <PieChart completed={pieChartData.completed} inProgress={pieChartData.inProgress} />
                            <div className="text-center mt-4">
                                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">Overall Progress</p>
                                <p className="text-3xl font-bold text-slate-800 dark:text-white">{progressPercentage.toFixed(0)}%</p>
                            </div>
                        </div>

                        <div className="flex-1 space-y-2">
                            <div className="flex items-center space-x-2">
                                <span className="w-4 h-4 bg-green-500 rounded-full"></span>
                                <span className="text-gray-600 dark:text-gray-300">Completed: {completedTopics}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="w-4 h-4 bg-yellow-400 rounded-full"></span>
                                <span className="text-gray-600 dark:text-gray-300">In Progress: {inProgressTopics}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <span className="w-4 h-4 bg-gray-200 dark:bg-gray-600 rounded-full"></span>
                                <span className="text-gray-600 dark:text-gray-300">Not Started: {notStartedTopics}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 flex-wrap gap-4">
                        <div className="flex-grow flex items-center space-x-2 w-full sm:w-auto">
                            <input
                                type="text"
                                placeholder="Search topics..."
                                value={uiState.searchQuery}
                                onChange={(e) => setUiState(prev => ({ ...prev, searchQuery: e.target.value }))}
                                className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200 bg-white dark:bg-slate-700 text-slate-800 dark:text-white"
                            />
                        </div>
                        <div className="flex items-center space-x-2">
                            <span className="text-gray-600 dark:text-gray-300 font-medium">Filter by:</span>
                            <Select
                                options={filterOptions}
                                value={uiState.filter}
                                theme={theme}
                                onChange={(e) => setUiState(prev => ({ ...prev, filter: e.target.value }))}
                            />
                        </div>
                    </div>
                </header>

                <TopicList
  syllabus={SYLLABUS_DATA_PARALLEL}
  progressData={progressState}
  onTopicUpdate={updateProgress}
  onGenerateStudyPlan={handleGenerateStudyPlan}
  onGenerateInterviewQuestions={handleGenerateInterviewQuestions}
  searchQuery={uiState.searchQuery}
  filter={uiState.filter}
/>




            </div>
        </div>





    );
};

export default App;
