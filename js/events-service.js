/**
 * AWS SBG SKIT - Events & Registration Service Layer
 * Supports Firebase Firestore & Auth with LocalStorage sync & offline fallback.
 */

(function (window) {
  'use strict';

  const STORAGE_KEY_EVENTS = 'aws_sbg_events';
  const STORAGE_KEY_REGISTRATIONS = 'aws_sbg_registrations';
  const STORAGE_KEY_CONFIG = 'aws_sbg_firebase_config';
  const STORAGE_KEY_CHAMPIONS = 'aws_sbg_champions_v1';
  const STORAGE_KEY_CERTIFICATES = 'aws_sbg_certificates_v1';
  const STORAGE_KEY_CERT_CONFIG = 'aws_sbg_cert_config_v1';
  const STORAGE_KEY_CERT_TEMPLATES = 'aws_sbg_cert_templates_v1';
  const SESSION_AUTH_TOKEN = 'aws_sbg_admin_session';

  // Seed default champions mirroring champions.html
  const DEFAULT_CHAMPIONS = [
    {
      id: 'champ-1',
      title: 'Orientation Session Quiz Winner',
      badge: '🏆 1st PLACE',
      badgeClass: 'badge-first',
      imageUrl: 'assets/spotlight/winner-1.jpg',
      subtitle: 'Quiz Champions • Tech Merch & Certificates awarded during our inaugural session.',
      desc: 'Awarded to the top quiz champions during our inaugural AWS SBG SKIT Orientation Session! Quiz Champions received official certificates & tech merchandise.',
      likes: 42,
      createdAt: '2026-07-22T10:00:00Z'
    },
    {
      id: 'champ-2',
      title: 'Giveaway 1 Winner',
      badge: '🎁 GIVEAWAY',
      badgeClass: 'badge-giveaway',
      imageUrl: 'assets/spotlight/winner-2.jpg',
      subtitle: 'Exclusive Tech Hardware Giveaway — Gaming Mouse winner.',
      desc: 'Winner of our exclusive community tech hardware giveaway — receiving a high-performance gaming mouse.',
      likes: 35,
      createdAt: '2026-08-10T10:00:00Z'
    },
    {
      id: 'champ-3',
      title: 'Giveaway 2 Winner',
      badge: '🎁 GIVEAWAY',
      badgeClass: 'badge-giveaway',
      imageUrl: 'assets/spotlight/winner-3.jpg',
      subtitle: 'Celebrating our student builder with high-fidelity wireless earbuds giveaway prize.',
      desc: 'Celebrating our student builder with high-fidelity wireless earbuds giveaway prize.',
      likes: 39,
      createdAt: '2026-09-01T10:00:00Z'
    },
    {
      id: 'champ-4',
      title: 'Giveaway Winner',
      badge: '🎁 GIVEAWAY',
      badgeClass: 'badge-giveaway',
      imageUrl: 'assets/spotlight/winner-4.jpg',
      subtitle: 'Gaming Mouse Winner awarded for outstanding participation and trivia performance during AWS Cloud Quest.',
      desc: 'Gaming Mouse Winner awarded for outstanding participation and trivia performance during AWS Cloud Quest.',
      likes: 38,
      createdAt: '2026-09-15T10:00:00Z'
    },
    {
      id: 'champ-5',
      title: 'Quiz Winner',
      badge: '🏆 QUIZ',
      badgeClass: 'badge-first',
      imageUrl: 'assets/spotlight/winner-5.jpg',
      subtitle: 'AWS Belt Bag Winner receiving official AWS community merchandise kit for the AWS Quiz.',
      desc: 'AWS Belt Bag Winner receiving official AWS community merchandise kit for the AWS Quiz.',
      likes: 45,
      createdAt: '2026-09-27T10:00:00Z'
    },
    {
      id: 'champ-6',
      title: 'Winners',
      badge: '🏆 WINNERS',
      badgeClass: 'badge-winners',
      imageUrl: 'assets/spotlight/winner-6.jpg',
      subtitle: 'Event Prizes Distribution — celebrating outstanding student builders and quiz winners with official AWS community swag kits and notebooks.',
      desc: 'Event Prizes Distribution — celebrating outstanding student builders and quiz winners with official AWS community swag kits and notebooks.',
      likes: 49,
      createdAt: '2026-10-01T10:00:00Z'
    },
    {
      id: 'champ-7',
      title: 'AWS Cloud Quest Winner',
      badge: '⚡ CLOUD QUEST',
      badgeClass: 'badge-first',
      imageUrl: 'assets/spotlight/cloud-quest-winner-1.jpg',
      subtitle: 'AWS Cloud Quest Challenge Winner receiving the official AWS community merchandise kit.',
      desc: 'AWS Cloud Quest Challenge Winner receiving the official AWS community merchandise kit.',
      likes: 37,
      createdAt: '2026-10-13T10:00:00Z'
    },
    {
      id: 'champ-8',
      title: 'AWS Cloud Quest Winner',
      badge: '⚡ CLOUD QUEST',
      badgeClass: 'badge-first',
      imageUrl: 'assets/spotlight/cloud-quest-winner-2.jpg',
      subtitle: 'AWS Cloud Quest Challenge Winner receiving the official AWS community swag kit.',
      desc: 'AWS Cloud Quest Challenge Winner receiving the official AWS community swag kit.',
      likes: 41,
      createdAt: '2026-10-14T10:00:00Z'
    },
    {
      id: 'champ-9',
      title: 'Cloud Quest Trivia Champion',
      badge: '⚡ CLOUD QUEST',
      badgeClass: 'badge-first',
      imageUrl: 'assets/spotlight/aws-101-quiz-winner.jpg',
      subtitle: '120+ Active Builders participated in the hands-on 3D RPG cloud learning arena at SKIT Jaipur.',
      desc: '120+ Active Builders participated in the hands-on 3D RPG cloud learning arena at SKIT Jaipur.',
      likes: 54,
      createdAt: '2026-10-15T10:00:00Z'
    },
    {
      id: 'champ-10',
      title: 'Winner of Quiz in AWS 101 Session',
      badge: '🏆 QUIZ WINNER',
      badgeClass: 'badge-first',
      imageUrl: 'assets/spotlight/aws-101-quiz-winner.jpg',
      subtitle: 'Winner of the interactive quiz during the AWS 101 Technical Workshop session.',
      desc: 'Winner of the technical quiz during the AWS 101 Hands-On Workshop session receiving official AWS prize.',
      likes: 40,
      createdAt: '2026-10-26T10:00:00Z'
    }
  ];

  // Seed default events mirroring current index.html
  const DEFAULT_EVENTS = [
    {
      id: 'event-1',
      title: 'Orientation Session',
      category: 'Orientation',
      status: 'done',
      dateDisplay: '22nd July, 2026',
      dateISO: '2026-07-22',
      venue: 'Civil Audio Visual Lab, SKIT',
      description: "Meet the core team, get the full rundown on what the community runs this year, and find your track — whether you're brand new to cloud or already shipping.",
      badge: 'Completed — 22nd July, 2026',
      goodies: '🎁 Goodies Included',
      tag: 'Orientation',
      capacity: 150,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: 'https://www.meetup.com/aws-sbg-at-swami-keshvanand-institute-of-technology-jaipur/photos/36115634/',
      isFeatured: false,
      createdAt: '2026-07-01T10:00:00Z'
    },
    {
      id: 'event-2',
      title: 'Meet and Greet Session',
      category: 'Meet & Greet',
      status: 'done',
      dateDisplay: '16th Sept, 2026',
      dateISO: '2026-09-16',
      venue: 'SKIT Campus',
      description: 'Join us at our meet & greet session to know more about the community, meet core team members, and get started on cloud.',
      badge: 'Completed — 16th Sept, 2026',
      goodies: '🎁 Goodies Included',
      tag: 'Meet & Greet',
      capacity: 120,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: 'https://www.meetup.com/aws-sbg-at-swami-keshvanand-institute-of-technology/photos/36178799/',
      isFeatured: false,
      createdAt: '2026-09-01T10:00:00Z'
    },
    {
      id: 'event-3',
      title: 'Getting Started with AWS & Acing the Cloud Practitioner Certification',
      category: 'Certification',
      status: 'done',
      dateDisplay: '27th Sept, 2026',
      dateISO: '2026-09-27',
      venue: 'Seminar Hall, SKIT',
      description: 'Foundational deep-dive into AWS Cloud architecture, core cloud concepts, preparation roadmap, and proven tips to ace the AWS Certified Cloud Practitioner certification.',
      badge: 'Completed — 27th Sept, 2026',
      goodies: '🎁 Goodies Included',
      tag: 'Certification',
      capacity: 160,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: 'https://www.meetup.com/aws-sbg-at-swami-keshvanand-institute-of-technology/photos/36192178/',
      isFeatured: false,
      createdAt: '2026-09-15T10:00:00Z'
    },
    {
      id: 'event-4',
      title: 'AWS Cloud Quest',
      category: 'Cloud Quest',
      status: 'done',
      dateDisplay: '13th Oct, 2026',
      dateISO: '2026-10-13',
      venue: 'SKIT Labs & Online',
      description: 'Tired of boring slideshows and heavy documentation? Step into the arena and learn Cloud Computing by playing a real 3D role-playing game!',
      badge: 'Completed — 13th Oct, 2026',
      goodies: '🎁 Goodies Included',
      tag: 'Cloud Quest',
      capacity: 100,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: 'https://www.meetup.com/aws-sbg-at-swami-keshvanand-institute-of-technology/photos/36218463/',
      isFeatured: false,
      createdAt: '2026-10-01T10:00:00Z'
    },
    {
      id: 'event-5',
      title: 'AWS 101',
      category: 'Workshop',
      status: 'done',
      dateDisplay: '26th Oct, 2026',
      dateISO: '2026-10-26',
      venue: 'Computer Lab 3, SKIT',
      description: 'Technical Hands-On Workshop — learn AWS fundamentals, cloud infrastructure, and core services through interactive hands-on labs.',
      badge: 'Completed — 26th Oct, 2026',
      goodies: '🎁 Goodies Included',
      tag: 'Workshop',
      capacity: 110,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: 'https://www.meetup.com/aws-sbg-at-swami-keshvanand-institute-of-technology/photos/36237771/',
      isFeatured: false,
      createdAt: '2026-10-10T10:00:00Z'
    },
    {
      id: 'event-6',
      title: 'AWS re:Invent Watch & Build Party',
      category: 'Watch Party',
      status: 'open',
      dateDisplay: '5th Dec, 2026',
      dateISO: '2026-12-05',
      venue: 'Civil Audio Visual Lab, SKIT',
      description: 'Watch Party & Keynote Discussion — join us live to watch the latest announcements, breakthroughs, and game-changing cloud innovations straight from AWS re:Invent 2026.',
      badge: 'Upcoming — 5th Dec, 2026',
      goodies: '🎁 Goodies Included',
      tag: 'Watch Party',
      capacity: 120,
      registrationOpen: true,
      feedbackUrl: '',
      photosUrl: '',
      isFeatured: false,
      createdAt: '2026-11-01T10:00:00Z'
    },
    {
      id: 'event-7',
      title: 'AWSsome Hackathon',
      category: 'Hackathon',
      status: 'open',
      dateDisplay: '18th Dec, 2026',
      dateISO: '2026-12-18',
      venue: 'Auditorium & Innovation Hub, SKIT',
      description: 'The culmination of the year — a 24-hour hackathon where teams build, compete, and ship real cloud solutions. Build fast. Build on AWS.',
      badge: 'Upcoming — 18th Dec, 2026',
      goodies: '🎁 Goodies Included',
      tag: 'Hackathon',
      capacity: 150,
      registrationOpen: true,
      feedbackUrl: '',
      photosUrl: '',
      isFeatured: false,
      createdAt: '2026-11-05T10:00:00Z'
    },
    {
      id: 'event-8',
      title: 'Build with Kiro',
      category: 'Session',
      status: 'upcoming',
      dateDisplay: 'January 2027',
      dateISO: '2027-01-15',
      venue: 'Computer Center, SKIT',
      description: 'Live Building / Project Session — dive into hands-on building sessions using Kiro, learn by doing, and ship something real.',
      badge: 'Upcoming — Jan 2027',
      goodies: '🎁 Goodies Included',
      tag: 'Session',
      capacity: 80,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: '',
      isFeatured: false,
      createdAt: '2026-11-08T10:00:00Z'
    },
    {
      id: 'event-9',
      title: 'Career & Networking Session',
      category: 'Session',
      status: 'upcoming',
      dateDisplay: 'February 2027',
      dateISO: '2027-02-10',
      venue: 'Main Auditorium, SKIT',
      description: 'Guidance & Panel Discussion — build your professional network, sharpen your career strategy, and learn from industry insiders.',
      badge: 'Upcoming — Feb 2027',
      goodies: '🎁 Goodies Included',
      tag: 'Session',
      capacity: 200,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: '',
      isFeatured: false,
      createdAt: '2026-11-10T10:00:00Z'
    },
    {
      id: 'event-10',
      title: 'AWS Student Community Day',
      category: 'Community Day',
      status: 'upcoming',
      dateDisplay: 'Spring 2027',
      dateISO: '2027-03-20',
      venue: 'Full Campus Convention, SKIT Jaipur',
      description: "The biggest event of our year — a full-day community celebration with hands-on sessions, live demos, networking, and recognition. Don't miss it.",
      badge: '⭐ Featured Event',
      goodies: '🎁 Exclusive Merchandise',
      tag: 'Community Day',
      capacity: 350,
      registrationOpen: false,
      feedbackUrl: '',
      photosUrl: '',
      isFeatured: true,
      createdAt: '2026-11-12T10:00:00Z'
    }
  ];

  // Helper: SHA-256 hash string for credential verification
  async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Pre-configured Firebase Configuration for AWS SBG SKIT
  const DEFAULT_FIREBASE_CONFIG = {
    apiKey: "AIzaSyB_T38x3NS7VahZSAzmgTcMCXuGjzcQMB8",
    authDomain: "aws-sbg-skit.firebaseapp.com",
    projectId: "aws-sbg-skit",
    storageBucket: "aws-sbg-skit.firebasestorage.app",
    messagingSenderId: "398679730245",
    appId: "1:398679730245:web:129a5236528324605fdb2c",
    measurementId: "G-D9HLQXV63P"
  };

  class EventsService {
    constructor() {
      this.firebaseApp = null;
      this.firestore = null;
      this.isFirebaseReady = false;
      this.initLocalStore();
      this.initFirebase();
    }

    initLocalStore() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_EVENTS);
        if (!stored) {
          localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(DEFAULT_EVENTS));
        }
        if (!localStorage.getItem(STORAGE_KEY_CHAMPIONS)) {
          localStorage.setItem(STORAGE_KEY_CHAMPIONS, JSON.stringify(DEFAULT_CHAMPIONS));
        }
        if (!localStorage.getItem(STORAGE_KEY_REGISTRATIONS)) {
          localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify([]));
        }
        if (!localStorage.getItem(STORAGE_KEY_CERTIFICATES)) {
          localStorage.setItem(STORAGE_KEY_CERTIFICATES, JSON.stringify([]));
        }
        // Ensure credentials are NEVER stored on device cache / localStorage
        localStorage.removeItem('aws_sbg_admin_auth');
      } catch (e) {
        console.warn('LocalStorage access restricted:', e);
      }
    }

    initFirebase() {
      try {
        let config = DEFAULT_FIREBASE_CONFIG;
        const configStr = localStorage.getItem(STORAGE_KEY_CONFIG);
        if (configStr) {
          try {
            const parsed = JSON.parse(configStr);
            if (parsed && parsed.apiKey) config = parsed;
          } catch (e) {}
        }

        if (config && config.apiKey && config.projectId && window.firebase) {
          if (!window.firebase.apps.length) {
            this.firebaseApp = window.firebase.initializeApp(config);
          } else {
            this.firebaseApp = window.firebase.app();
          }
          this.firestore = window.firebase.firestore();
          this.isFirebaseReady = true;
          console.log('Firebase Firestore connected successfully to project:', config.projectId);
        }
      } catch (err) {
        console.warn('Firebase initialization skipped or failed:', err);
      }
    }

    setFirebaseConfig(config) {
      if (!config) {
        localStorage.removeItem(STORAGE_KEY_CONFIG);
        this.initFirebase();
        return { success: true };
      }
      try {
        localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
        this.initFirebase();
        return { success: true };
      } catch (err) {
        return { success: false, error: err.message };
      }
    }

    getFirebaseConfig() {
      try {
        const str = localStorage.getItem(STORAGE_KEY_CONFIG);
        return str ? JSON.parse(str) : DEFAULT_FIREBASE_CONFIG;
      } catch (e) {
        return DEFAULT_FIREBASE_CONFIG;
      }
    }

    // ==========================================
    // AUTHENTICATION
    // ==========================================
    async login(username, password, remember = false) {
      if (!username || !password) {
        return { success: false, message: 'Please enter both username and password.' };
      }

      const cleanUser = username.trim().toLowerCase();

      // Client-side format validation
      if (cleanUser.length < 3 || cleanUser.length > 30) {
        return { success: false, message: 'Username must be between 3 and 30 characters.' };
      }
      if (password.length < 6) {
        return { success: false, message: 'Password must be at least 6 characters.' };
      }

      // Try server-side authentication endpoint first (when hosted on HTTP/HTTPS server)
      if (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol.startsWith('http')) {
        try {
          const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: cleanUser, password })
          });

          const data = await response.json();
          if (response.ok && data.success && data.token) {
            const sessionPayload = JSON.stringify({
              token: data.token,
              username: data.username,
              loggedInAt: new Date().toISOString(),
              serverVerified: true,
              remember: !!remember
            });
            sessionStorage.setItem(SESSION_AUTH_TOKEN, sessionPayload);
            if (remember) {
              localStorage.setItem(SESSION_AUTH_TOKEN, sessionPayload);
            } else {
              localStorage.removeItem(SESSION_AUTH_TOKEN);
            }
            return { success: true, username: data.username };
          } else if (response.status === 401 || (data && data.errors)) {
            return { success: false, message: (data.errors && data.errors[0]) || 'Invalid username or password.' };
          }
        } catch (networkErr) {
          // Fall through to direct Firestore verification only if server is unreachable
        }
      }

      // Fallback: Verify strictly from Firestore Cloud Database (0 device cache fallback)
      const inputHash = await sha256(`${cleanUser}:${password}`);

      try {
        if (this.isFirebaseReady && this.firestore) {
          const fireDoc = await this.firestore.collection('registrations').doc('sbg_admin_auth').get();
          if (fireDoc.exists) {
            const data = fireDoc.data();
            const validUser = (data.username || 'admin').toLowerCase();
            const validHash = data.hash;

            if (cleanUser === validUser && inputHash === validHash) {
              const token = 'sbg_adm_' + Math.random().toString(36).substring(2) + Date.now();
              const sessionPayload = JSON.stringify({
                token,
                username: cleanUser,
                loggedInAt: new Date().toISOString(),
                serverVerified: false,
                remember: !!remember
              });
              sessionStorage.setItem(SESSION_AUTH_TOKEN, sessionPayload);
              if (remember) {
                localStorage.setItem(SESSION_AUTH_TOKEN, sessionPayload);
              } else {
                localStorage.removeItem(SESSION_AUTH_TOKEN);
              }
              return { success: true, username: cleanUser };
            }
          }
        }
        return { success: false, message: 'Invalid username or password.' };
      } catch (e) {
        return { success: false, message: 'Login error: ' + e.message };
      }
    }

    isAuthenticated() {
      try {
        const session = sessionStorage.getItem(SESSION_AUTH_TOKEN) || localStorage.getItem(SESSION_AUTH_TOKEN);
        if (!session) return false;
        const parsed = JSON.parse(session);
        return !!parsed.token;
      } catch (e) {
        return false;
      }
    }

    getCurrentUser() {
      try {
        const session = sessionStorage.getItem(SESSION_AUTH_TOKEN) || localStorage.getItem(SESSION_AUTH_TOKEN);
        return session ? JSON.parse(session).username : null;
      } catch (e) {
        return null;
      }
    }

    logout() {
      try {
        sessionStorage.removeItem(SESSION_AUTH_TOKEN);
        localStorage.removeItem(SESSION_AUTH_TOKEN);
      } catch (e) {}
    }

    async changeAdminPassword(currentPassword, newUsername, newPassword) {
      if (!currentPassword) {
        return { success: false, message: 'Current password is required.' };
      }
      if (!newPassword || newPassword.length < 6) {
        return { success: false, message: 'New password must be at least 6 characters.' };
      }

      // Try server-side API first to update Firestore cloud database
      if (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol.startsWith('http')) {
        try {
          const response = await fetch('/api/auth/change-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              currentPassword,
              newUsername: (newUsername && newUsername.trim()) ? newUsername.trim().toLowerCase() : '',
              newPassword
            })
          });

          const data = await response.json();
          if (response.ok && data.success) {
            // Ensure no legacy credentials cached on device
            localStorage.removeItem('aws_sbg_admin_auth');

            // Update session
            const finalUser = data.username || newUsername || 'admin';
            const session = sessionStorage.getItem(SESSION_AUTH_TOKEN) || localStorage.getItem(SESSION_AUTH_TOKEN);
            if (session) {
              const parsed = JSON.parse(session);
              parsed.username = finalUser;
              sessionStorage.setItem(SESSION_AUTH_TOKEN, JSON.stringify(parsed));
              if (localStorage.getItem(SESSION_AUTH_TOKEN)) {
                localStorage.setItem(SESSION_AUTH_TOKEN, JSON.stringify(parsed));
              }
            }
            return { success: true, message: data.message || 'Admin credentials updated successfully in database!' };
          } else {
            return { success: false, message: data.error || 'Failed to update credentials.' };
          }
        } catch (netErr) {
          // Fall through to direct Firestore update if server endpoint unavailable
        }
      }

      // Direct Firestore update fallback (when running without serverless API)
      if (this.isFirebaseReady && this.firestore) {
        try {
          const fireDoc = await this.firestore.collection('registrations').doc('sbg_admin_auth').get();
          if (!fireDoc.exists) {
            return { success: false, message: 'Admin account not found in database.' };
          }
          const data = fireDoc.data();
          const activeUser = (data.username || 'admin').toLowerCase();
          const activeHash = data.hash;

          const curHash = await sha256(`${activeUser}:${currentPassword}`);
          if (curHash !== activeHash) {
            return { success: false, message: 'Current password is incorrect.' };
          }

          const finalUser = (newUsername && newUsername.trim()) ? newUsername.trim().toLowerCase() : activeUser;
          const newHash = await sha256(`${finalUser}:${newPassword}`);
          const newAuthData = {
            username: finalUser,
            hash: newHash,
            updatedAt: new Date().toISOString()
          };

          await this.firestore.collection('registrations').doc('sbg_admin_auth').set(newAuthData);
          localStorage.removeItem('aws_sbg_admin_auth');

          return { success: true, message: 'Admin credentials updated successfully in database!' };
        } catch (dbErr) {
          return { success: false, message: 'Database error: ' + dbErr.message };
        }
      }

      return { success: false, message: 'Unable to connect to database to update credentials.' };
    }

    // ==========================================
    // EVENTS CRUD
    // ==========================================
    async getEvents() {
      const getEventTimestamp = (ev) => {
        if (!ev) return 0;
        if (ev.dateISO) {
          const t = new Date(ev.dateISO).getTime();
          if (!isNaN(t) && t > 0) return t;
        }
        if (ev.dateDisplay) {
          const clean = ev.dateDisplay.replace(/(\d+)(st|nd|rd|th)/gi, '$1');
          const t = new Date(clean).getTime();
          if (!isNaN(t) && t > 0) return t;
          const m = ev.dateDisplay.match(/spring\s*(\d{4})/i);
          if (m) return new Date(`${m[1]}-03-20`).getTime();
        }
        if (ev.createdAt) {
          const t = new Date(ev.createdAt).getTime();
          if (!isNaN(t) && t > 0) return t;
        }
        return parseInt((ev.id || '').replace(/\D/g, ''), 10) || 0;
      };

      const sortTimelineEvents = (arr) => {
        return (arr || []).slice().sort((a, b) => {
          const isDoneA = a.status === 'done';
          const isDoneB = b.status === 'done';
          // Past / Completed events come first, then active/upcoming events
          if (isDoneA !== isDoneB) return isDoneA ? -1 : 1;
          const tA = getEventTimestamp(a);
          const tB = getEventTimestamp(b);
          if (tA && tB && tA !== tB) return tA - tB;
          const numA = parseInt((a.id || '').replace(/\D/g, ''), 10) || 0;
          const numB = parseInt((b.id || '').replace(/\D/g, ''), 10) || 0;
          return numA - numB;
        });
      };

      // If Firebase Firestore is active, fetch from it
      if (this.isFirebaseReady && this.firestore) {
        try {
          const snapshot = await this.firestore.collection('events').get();
          if (!snapshot.empty) {
            const list = [];
            snapshot.forEach(doc => {
              list.push({ id: doc.id, ...doc.data() });
            });
            const sortedList = sortTimelineEvents(list);
            // Update local cache
            localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(sortedList));
            return sortedList;
          } else {
            // First time sync: seed initial roadmap events into Firestore collection
            console.log('Seeding initial community events into Firestore...');
            const seedPromises = DEFAULT_EVENTS.map(ev => 
              this.firestore.collection('events').doc(ev.id).set(ev)
            );
            await Promise.all(seedPromises);
            const sortedDefaults = sortTimelineEvents(DEFAULT_EVENTS);
            localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(sortedDefaults));
            return sortedDefaults;
          }
        } catch (err) {
          console.warn('Failed to fetch events from Firestore, falling back to local store:', err);
        }
      }

      // Local storage fallback
      try {
        const data = localStorage.getItem(STORAGE_KEY_EVENTS);
        const list = data ? JSON.parse(data) : DEFAULT_EVENTS;
        return sortTimelineEvents(list);
      } catch (e) {
        return sortTimelineEvents(DEFAULT_EVENTS);
      }
    }

    async getEventById(eventId) {
      const events = await this.getEvents();
      return events.find(ev => ev.id === eventId) || null;
    }

    async saveEvent(eventData) {
      if (!eventData.title || !eventData.dateDisplay) {
        throw new Error('Event Title and Date are required.');
      }

      let events = await this.getEvents();
      const isNew = !eventData.id;
      const now = new Date().toISOString();

      const normalizedEvent = {
        id: eventData.id || ('event-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 4)),
        title: eventData.title.trim(),
        category: eventData.category || 'Workshop',
        status: eventData.status || 'open', // 'open', 'upcoming', 'done'
        dateDisplay: eventData.dateDisplay.trim(),
        dateISO: eventData.dateISO || now.split('T')[0],
        venue: eventData.venue ? eventData.venue.trim() : 'SKIT Campus, Jaipur',
        description: eventData.description ? eventData.description.trim() : '',
        badge: eventData.badge || (eventData.status === 'done' ? (eventData.dateDisplay ? `Completed — ${eventData.dateDisplay.trim()}` : 'Completed') : (eventData.status === 'open' ? 'Registrations Open' : (eventData.dateDisplay ? `Upcoming — ${eventData.dateDisplay.trim()}` : 'Upcoming'))),
        goodies: eventData.goodies || '🎁 Goodies Included',
        tag: eventData.tag || eventData.category || 'Event',
        capacity: eventData.capacity ? parseInt(eventData.capacity, 10) : 100,
        registrationOpen: eventData.registrationOpen !== false,
        feedbackUrl: eventData.feedbackUrl ? eventData.feedbackUrl.trim() : '',
        photosUrl: eventData.photosUrl ? eventData.photosUrl.trim() : '',
        bannerUrl: eventData.bannerUrl ? eventData.bannerUrl.trim() : '',
        registrationType: eventData.registrationType === 'external' ? 'external' : 'native',
        externalRegistrationUrl: eventData.registrationType === 'external' ? (eventData.externalRegistrationUrl || '').trim() : '',
        registrationFields: eventData.registrationFields || {
          phone: true,
          branch: true,
          year: true,
          rollNumber: true,
          query: true,
          custom: false,
          customLabel: ''
        },
        isFeatured: !!eventData.isFeatured,
        updatedAt: now,
        createdAt: eventData.createdAt || now
      };

      if (isNew) {
        events.unshift(normalizedEvent);
      } else {
        const index = events.findIndex(e => e.id === normalizedEvent.id);
        if (index !== -1) {
          events[index] = { ...events[index], ...normalizedEvent };
        } else {
          events.unshift(normalizedEvent);
        }
      }

      // Persist to local storage
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));

      // Persist to Firestore if ready
      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('events').doc(normalizedEvent.id).set(normalizedEvent, { merge: true });
        } catch (err) {
          console.warn('Failed to save event to Firestore:', err);
        }
      }

      return normalizedEvent;
    }

    async deleteEvent(eventId) {
      let events = await this.getEvents();
      events = events.filter(e => e.id !== eventId);
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(events));

      // Also clean up registrations
      let regs = this.getLocalRegistrations();
      regs = regs.filter(r => r.eventId !== eventId);
      localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify(regs));

      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('events').doc(eventId).delete();
        } catch (err) {
          console.warn('Failed to delete event from Firestore:', err);
        }
      }

      return { success: true };
    }

    async toggleRegistrationStatus(eventId, isOpen) {
      const event = await this.getEventById(eventId);
      if (!event) throw new Error('Event not found.');
      event.registrationOpen = isOpen;
      if (isOpen && event.status === 'done') {
        event.status = 'open';
      }
      return await this.saveEvent(event);
    }

    // ==========================================
    // REGISTRATIONS
    // ==========================================
    getLocalRegistrations() {
      try {
        const data = localStorage.getItem(STORAGE_KEY_REGISTRATIONS);
        const list = data ? JSON.parse(data) : [];
        return list.filter(r => r && r.id !== 'sbg_admin_auth' && !String(r.id).startsWith('sbg_cert_') && r.recordType !== 'certificate');
      } catch (e) {
        return [];
      }
    }

    async getAllRegistrations() {
      if (this.isFirebaseReady && this.firestore) {
        try {
          const snapshot = await this.firestore.collection('registrations').orderBy('registeredAt', 'desc').get();
          if (!snapshot.empty) {
            const list = [];
            snapshot.forEach(doc => {
              const data = doc.data() || {};
              if (
                doc.id !== 'sbg_admin_auth' &&
                !doc.id.startsWith('sbg_cert_') &&
                !doc.id.startsWith('sbg_tpl_') &&
                data.recordType !== 'certificate' &&
                data.recordType !== 'cert_template'
              ) {
                list.push({ id: doc.id, ...data });
              }
            });
            localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify(list));
            return list;
          }
        } catch (err) {
          console.warn('Firestore registrations fetch failed, using local:', err);
        }
      }
      return this.getLocalRegistrations();
    }

    async getRegistrationsByEvent(eventId) {
      const all = await this.getAllRegistrations();
      return all.filter(r => r.eventId === eventId);
    }

    async registerAttendee(data) {
      const { eventId, fullName, email, phone, college, branch, year, rollNumber, query, customQuestion, customAnswer, customResponses } = data;

      // 1. Strict Validation
      if (!eventId) throw new Error('Event ID is missing.');

      const cleanName = (fullName || '').trim();
      if (!cleanName || cleanName.length < 2) {
        throw new Error('Full Name must be at least 2 characters long.');
      }
      if (!/^[a-zA-Z\s\.\-']{2,80}$/.test(cleanName)) {
        throw new Error('Full Name can only contain letters, spaces, hyphens, and dots.');
      }

      const cleanEmail = (email || '').trim().toLowerCase();
      const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
      if (!emailRegex.test(cleanEmail)) {
        throw new Error('Please enter a valid email address.');
      }

      // Check event exists and is open
      const event = await this.getEventById(eventId);
      if (!event) {
        throw new Error('Event not found.');
      }
      if (!event.registrationOpen) {
        throw new Error('Registrations for this event are currently closed.');
      }

      const fields = event.registrationFields || {
        phone: true,
        branch: true,
        year: true,
        rollNumber: true,
        query: true,
        custom: false,
        customQuestions: []
      };

      // Check custom questions requiredness
      if (Array.isArray(fields.customQuestions)) {
        for (const cq of fields.customQuestions) {
          if (cq && cq.required) {
            let answered = false;
            if (Array.isArray(customResponses)) {
              const matched = customResponses.find(cr => cr && cr.prompt === cq.prompt);
              if (matched && matched.answer && matched.answer.trim()) {
                answered = true;
              }
            } else if (customQuestion === cq.prompt && customAnswer && customAnswer.trim()) {
              answered = true;
            }
            if (!answered) {
              throw new Error(`Please answer the required question: "${cq.prompt}"`);
            }
          }
        }
      }

      // Mobile number validation (mandatory only if enabled for this event)
      let normalizedPhone = '';
      if (fields.phone !== false || phone) {
        const cleanPhone = (phone || '').trim().replace(/[\s\-\+]/g, '');
        normalizedPhone = cleanPhone.startsWith('91') && cleanPhone.length === 12 ? cleanPhone.substring(2) : cleanPhone;
        if (fields.phone !== false && !/^[6-9]\d{9}$/.test(normalizedPhone)) {
          throw new Error('Mobile number must be a valid 10-digit Indian number starting with 6, 7, 8, or 9.');
        }
      }

      // Roll number validation (mandatory only if enabled for this event)
      let cleanRoll = '';
      if (fields.rollNumber !== false || rollNumber) {
        cleanRoll = (rollNumber || '').trim().toUpperCase();
        if (fields.rollNumber !== false) {
          if (!cleanRoll || cleanRoll.length < 4 || cleanRoll.length > 25) {
            throw new Error('Roll Number must be between 4 and 25 characters.');
          }
          if (!/^[A-Z0-9\/\-]{4,25}$/.test(cleanRoll)) {
            throw new Error('Roll Number can only contain alphanumeric characters, hyphens, and slashes.');
          }
        }
      }

      // Check current capacity
      const currentRegistrations = await this.getRegistrationsByEvent(eventId);
      if (event.capacity && currentRegistrations.length >= event.capacity) {
        throw new Error(`This event has reached its maximum seat limit of ${event.capacity} participants.`);
      }

      // Duplicate check (Device, Email & Roll Number)
      // 1. Device check: Only 1 registration per device per event
      try {
        const deviceRegsStr = localStorage.getItem('sbg_registered_events');
        if (deviceRegsStr) {
          const deviceRegs = JSON.parse(deviceRegsStr);
          if (deviceRegs && deviceRegs[eventId]) {
            throw new Error('Already registered: A registration for this event has already been completed from this device.');
          }
        }
      } catch (devErr) {
        if (devErr.message && devErr.message.startsWith('Already registered:')) {
          throw devErr;
        }
      }

      // 2. Email duplicate check: Only 1 registration per email per event
      const isEmailDuplicate = currentRegistrations.some(r => r.email && r.email.toLowerCase() === cleanEmail);
      if (isEmailDuplicate) {
        throw new Error('Already registered: You have already registered for this event with this email address.');
      }

      if (cleanRoll) {
        const isRollDuplicate = currentRegistrations.some(r => r.rollNumber && r.rollNumber.toUpperCase() === cleanRoll);
        if (isRollDuplicate) {
          throw new Error('Already registered: You have already registered for this event with this roll number.');
        }
      }

      // 2. Try Serverless API Submission first (Server-side validation & verification)
      let regId = null;
      if (typeof window !== 'undefined' && window.location && window.location.protocol && window.location.protocol.startsWith('http')) {
        try {
          const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              eventId: event.id,
              fullName: cleanName,
              email: cleanEmail,
              phone: normalizedPhone,
              college: (college && college.trim()) ? college.trim() : 'SKIT Jaipur',
              branch: branch || 'CSE',
              year: year || '1st Year',
              rollNumber: cleanRoll,
              query: (query || '').trim(),
              customQuestion: (customQuestion || (fields.custom && fields.customLabel) || '').trim(),
              customAnswer: (customAnswer || '').trim()
            })
          });

          if (response.ok) {
            const resData = await response.json();
            if (resData.success && resData.registrationId) {
              regId = resData.registrationId;
            }
          } else if (response.status === 400 || response.status === 429) {
            const errData = await response.json().catch(() => ({}));
            const errMsg = (errData.errors && errData.errors[0]) || 'Registration rejected by server.';
            throw new Error(errMsg);
          }
        } catch (fetchErr) {
          if (fetchErr.message && !fetchErr.message.includes('fetch') && !fetchErr.message.includes('URL')) {
            throw fetchErr; // Re-throw actual server validation error
          }
          // Network/offline fallback
        }
      }

      // 3. Fallback ID generation if offline
      if (!regId) {
        regId = 'SBG-' + Math.random().toString(36).substring(2, 7).toUpperCase();
      }

      const registration = {
        id: regId,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.dateDisplay,
        fullName: cleanName,
        email: cleanEmail,
        phone: normalizedPhone,
        college: (college && college.trim()) ? college.trim() : 'SKIT Jaipur',
        branch: branch ? branch.trim() : 'CSE',
        year: year ? year.trim() : '1st Year',
        rollNumber: cleanRoll,
        query: (query || '').trim(),
        customResponses: Array.isArray(customResponses) ? customResponses : [],
        customQuestion: (customQuestion || (fields.custom && fields.customLabel) || '').trim(),
        customAnswer: (customAnswer || '').trim(),
        registeredAt: new Date().toISOString()
      };

      // Save locally
      const allRegs = this.getLocalRegistrations();
      allRegs.unshift(registration);
      localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify(allRegs));

      // Save to Firestore if connected
      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('registrations').doc(regId).set(registration);
        } catch (err) {
          console.warn('Failed to save registration to Firestore:', err);
        }
      }

      // Record device registration
      try {
        const deviceRegsStr = localStorage.getItem('sbg_registered_events');
        const deviceRegs = deviceRegsStr ? JSON.parse(deviceRegsStr) : {};
        deviceRegs[eventId] = { email: cleanEmail, registrationId: regId, registeredAt: new Date().toISOString() };
        localStorage.setItem('sbg_registered_events', JSON.stringify(deviceRegs));
      } catch (e) {}

      return {
        success: true,
        registrationId: regId,
        eventTitle: event.title,
        attendeeName: cleanName
      };
    }

    async deleteRegistration(registrationId) {
      let regs = this.getLocalRegistrations();
      regs = regs.filter(r => r.id !== registrationId);
      localStorage.setItem(STORAGE_KEY_REGISTRATIONS, JSON.stringify(regs));

      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('registrations').doc(registrationId).delete();
        } catch (err) {
          console.warn('Failed to delete registration from Firestore:', err);
        }
      }

      return { success: true };
    }

    // ==========================================
    // EXPORT TO CSV
    // ==========================================
    generateRegistrationsCSV(registrations, eventTitle = 'Event') {
      if (!registrations || registrations.length === 0) {
        return null;
      }

      // Collect all distinct custom question prompts across these registrations
      const customPrompts = [];
      registrations.forEach(r => {
        if (Array.isArray(r.customResponses)) {
          r.customResponses.forEach(cr => {
            if (cr && cr.prompt && !customPrompts.includes(cr.prompt)) {
              customPrompts.push(cr.prompt);
            }
          });
        } else if (r.customQuestion && !customPrompts.includes(r.customQuestion)) {
          customPrompts.push(r.customQuestion);
        }
      });

      const baseHeaders = [
        'Registration ID',
        'Registered At',
        'Event Title',
        'Full Name',
        'Email Address',
        'Phone Number',
        'College / Institute',
        'Branch / Department',
        'Year of Study',
        'Roll Number',
        'Questions / Notes'
      ];

      const headers = [
        ...baseHeaders,
        ...customPrompts.map(p => `"${p.replace(/"/g, '""')}"`)
      ];

      const rows = registrations.map(r => {
        const row = [
          `"${r.id || ''}"`,
          `"${r.registeredAt ? new Date(r.registeredAt).toLocaleString() : ''}"`,
          `"${(r.eventTitle || eventTitle).replace(/"/g, '""')}"`,
          `"${(r.fullName || '').replace(/"/g, '""')}"`,
          `"${(r.email || '').replace(/"/g, '""')}"`,
          `"${(r.phone || '').replace(/"/g, '""')}"`,
          `"${(r.college || '').replace(/"/g, '""')}"`,
          `"${(r.branch || '').replace(/"/g, '""')}"`,
          `"${(r.year || '').replace(/"/g, '""')}"`,
          `"${(r.rollNumber || '').replace(/"/g, '""')}"`,
          `"${(r.query || '').replace(/"/g, '""')}"`
        ];

        customPrompts.forEach(p => {
          let ans = '';
          if (Array.isArray(r.customResponses)) {
            const found = r.customResponses.find(cr => cr && cr.prompt === p);
            if (found) ans = found.answer || '';
          } else if (r.customQuestion === p) {
            ans = r.customAnswer || '';
          }
          row.push(`"${ans.replace(/"/g, '""')}"`);
        });

        return row;
      });

      const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\r\n');
      return csvContent;
    }

    downloadCSV(csvString, filename) {
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    // ==========================================
    // HALL OF FAME / CHAMPIONS CRUD
    // ==========================================
    async getChampions() {
      if (this.isFirebaseReady && this.firestore) {
        try {
          const snapshot = await this.firestore.collection('champions').orderBy('createdAt', 'desc').get();
          if (!snapshot.empty) {
            const list = [];
            snapshot.forEach(doc => {
              list.push({ id: doc.id, ...doc.data() });
            });
            localStorage.setItem(STORAGE_KEY_CHAMPIONS, JSON.stringify(list));
            return list;
          } else {
            console.log('Seeding initial Hall of Fame champions into Firestore...');
            const seedPromises = DEFAULT_CHAMPIONS.map(ch =>
              this.firestore.collection('champions').doc(ch.id).set(ch)
            );
            await Promise.all(seedPromises);
            localStorage.setItem(STORAGE_KEY_CHAMPIONS, JSON.stringify(DEFAULT_CHAMPIONS));
            return DEFAULT_CHAMPIONS;
          }
        } catch (err) {
          console.warn('Failed to fetch champions from Firestore, falling back to local storage:', err);
        }
      }

      // Local storage fallback
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CHAMPIONS);
        if (stored) return JSON.parse(stored);
      } catch (e) {}

      return DEFAULT_CHAMPIONS;
    }

    async saveChampion(champData) {
      let champions = await this.getChampions();
      const isNew = !champData.id;
      const now = new Date().toISOString();

      const normalizedChamp = {
        id: champData.id || ('champ-' + Date.now().toString(36)),
        title: (champData.title || '').trim(),
        badge: (champData.badge || '🏆 WINNER').trim(),
        badgeClass: champData.badgeClass || 'badge-first',
        subtitle: (champData.subtitle || '').trim(),
        desc: (champData.desc || '').trim(),
        event: (champData.event || '').trim(),
        imageUrl: (champData.imageUrl || '').trim(),
        likes: typeof champData.likes === 'number' ? champData.likes : Math.floor(Math.random() * 20) + 30,
        createdAt: champData.createdAt || now,
        updatedAt: now
      };

      if (isNew) {
        champions.unshift(normalizedChamp);
      } else {
        const idx = champions.findIndex(c => c.id === normalizedChamp.id);
        if (idx !== -1) {
          champions[idx] = { ...champions[idx], ...normalizedChamp };
        } else {
          champions.unshift(normalizedChamp);
        }
      }

      localStorage.setItem(STORAGE_KEY_CHAMPIONS, JSON.stringify(champions));

      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('champions').doc(normalizedChamp.id).set(normalizedChamp, { merge: true });
        } catch (err) {
          console.warn('Failed to save champion to Firestore:', err);
        }
      }

      return normalizedChamp;
    }

    async deleteChampion(champId) {
      let champions = await this.getChampions();
      champions = champions.filter(c => c.id !== champId);
      localStorage.setItem(STORAGE_KEY_CHAMPIONS, JSON.stringify(champions));

      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('champions').doc(champId).delete();
        } catch (err) {
          console.warn('Failed to delete champion from Firestore:', err);
        }
      }

      return { success: true };
    }

    // ==========================================
    // CERTIFICATES MANAGEMENT & VERIFICATION
    // ==========================================
    _certDocId(certId) {
      const cleanId = (certId || '').trim().toUpperCase();
      return 'sbg_cert_' + cleanId;
    }

    _templateDocId(tplId) {
      const cleanId = String(tplId || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
      return 'sbg_tpl_' + cleanId;
    }

    async _writeFirestoreRegDoc(docId, payload) {
      // 1. Primary: Store in Firestore `registrations` collection (open read/write rules)
      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('registrations').doc(docId).set(payload, { merge: true });
          return true;
        } catch (err) {
          console.warn('Firestore registrations write error:', err);
        }
      }

      // 2. Fallback: Direct Firestore REST API PATCH
      try {
        if (typeof fetch === 'function') {
          const fields = {};
          Object.keys(payload).forEach(k => {
            const v = payload[k];
            if (v === null || v === undefined) {
              fields[k] = { nullValue: null };
            } else if (typeof v === 'boolean') {
              fields[k] = { booleanValue: v };
            } else if (typeof v === 'number') {
              fields[k] = { integerValue: String(Math.round(v)) };
            } else {
              fields[k] = { stringValue: String(v) };
            }
          });
          const resp = await fetch(`https://firestore.googleapis.com/v1/projects/aws-sbg-skit/databases/(default)/documents/registrations/${encodeURIComponent(docId)}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fields })
          });
          if (resp.ok) return true;
        }
      } catch (restErr) {
        console.warn('Firestore REST write fallback failed:', restErr);
      }

      return false;
    }

    async _syncCertToFirestore(certRecord) {
      if (!certRecord || !certRecord.id) return false;
      return this._writeFirestoreRegDoc(this._certDocId(certRecord.id), {
        ...certRecord,
        recordType: 'certificate'
      });
    }

    async getCustomTemplates() {
      let localList = [];
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERT_TEMPLATES);
        localList = stored ? JSON.parse(stored) : [];
      } catch (e) {
        localList = [];
      }

      const tplMap = {};
      localList.forEach(t => {
        if (t && t.id) tplMap[t.id] = t;
      });

      if (this.isFirebaseReady && this.firestore) {
        try {
          const snapshot = await this.firestore.collection('registrations').where('recordType', '==', 'cert_template').get();
          snapshot.forEach(doc => {
            const data = doc.data();
            if (data && data.id) tplMap[data.id] = data;
          });
        } catch (err) {
          console.warn('Failed to fetch custom templates from Firestore, using local store:', err);
        }
      }

      const merged = Object.values(tplMap).sort((a, b) => {
        const tA = new Date(a.createdAt || 0).getTime() || 0;
        const tB = new Date(b.createdAt || 0).getTime() || 0;
        return tB - tA;
      });

      try {
        localStorage.setItem(STORAGE_KEY_CERT_TEMPLATES, JSON.stringify(merged));
      } catch (e) {}

      return merged;
    }

    async getCustomTemplateById(tplId) {
      if (!tplId) return null;
      const docId = this._templateDocId(tplId);

      // 1. Check LocalStorage first for instant hit
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERT_TEMPLATES);
        const list = stored ? JSON.parse(stored) : [];
        const localMatch = list.find(t => t && t.id === tplId);
        if (localMatch) return localMatch;
      } catch (e) {}

      // 2. Check Firestore SDK
      if (this.isFirebaseReady && this.firestore) {
        try {
          const doc = await this.firestore.collection('registrations').doc(docId).get();
          if (doc.exists) return doc.data();
        } catch (e) {}
      }

      // 3. Fallback Firestore REST API (works without Firebase SDK auth)
      try {
        if (typeof fetch === 'function') {
          const restRes = await fetch(`https://firestore.googleapis.com/v1/projects/aws-sbg-skit/databases/(default)/documents/registrations/${encodeURIComponent(docId)}`);
          if (restRes.ok) {
            const restJson = await restRes.json();
            if (restJson && restJson.fields) {
              return this._decodeFirestoreFields(restJson.fields);
            }
          }
        }
      } catch (e) {}

      return null;
    }

    async saveCustomTemplate(tplData) {
      if (!tplData || !tplData.id) throw new Error('Custom template data is required.');
      const now = new Date().toISOString();
      const record = {
        ...tplData,
        recordType: 'cert_template',
        isCustom: true,
        updatedAt: now,
        createdAt: tplData.createdAt || now
      };

      let list = [];
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERT_TEMPLATES);
        list = stored ? JSON.parse(stored) : [];
      } catch (e) {
        list = [];
      }

      const idx = list.findIndex(t => t && t.id === record.id);
      if (idx !== -1) list[idx] = record;
      else list.unshift(record);

      try {
        localStorage.setItem(STORAGE_KEY_CERT_TEMPLATES, JSON.stringify(list));
      } catch (e) {}

      await this._writeFirestoreRegDoc(this._templateDocId(record.id), record);
      return record;
    }

    async deleteCustomTemplate(tplId) {
      if (!tplId) return { success: false };
      let list = [];
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERT_TEMPLATES);
        list = stored ? JSON.parse(stored) : [];
      } catch (e) {
        list = [];
      }
      list = list.filter(t => t && t.id !== tplId);
      try {
        localStorage.setItem(STORAGE_KEY_CERT_TEMPLATES, JSON.stringify(list));
      } catch (e) {}

      const docId = this._templateDocId(tplId);
      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('registrations').doc(docId).delete();
        } catch (e) {}
      }
      return { success: true };
    }

    _decodeFirestoreFields(fields) {
      if (!fields) return null;
      const obj = {};
      Object.keys(fields).forEach(k => {
        const val = fields[k];
        if (!val) return;
        if ('stringValue' in val) obj[k] = val.stringValue;
        else if ('booleanValue' in val) obj[k] = val.booleanValue;
        else if ('integerValue' in val) obj[k] = Number(val.integerValue);
        else if ('doubleValue' in val) obj[k] = Number(val.doubleValue);
        else if ('nullValue' in val) obj[k] = null;
      });
      return obj;
    }

    async getCertificates() {
      let localList = [];
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERTIFICATES);
        localList = stored ? JSON.parse(stored) : [];
      } catch (e) {
        localList = [];
      }

      const certMap = {};
      localList.forEach(c => {
        if (c && c.id) certMap[c.id.toUpperCase()] = c;
      });

      if (this.isFirebaseReady && this.firestore) {
        try {
          const snapshot = await this.firestore.collection('registrations').where('recordType', '==', 'certificate').get();
          const cloudIds = new Set();
          snapshot.forEach(doc => {
            const data = doc.data();
            if (data && data.id) {
              const key = data.id.toUpperCase();
              cloudIds.add(key);
              certMap[key] = data;
            }
          });

          // Auto-backfill any local-only certificates (e.g. previously blocked from `certificates` collection) to Firestore
          const localOnly = localList.filter(c => c && c.id && !cloudIds.has(c.id.toUpperCase()));
          if (localOnly.length > 0 && this.isAuthenticated()) {
            Promise.all(localOnly.map(c => this._syncCertToFirestore(c))).catch(() => {});
          }
        } catch (err) {
          console.warn('Failed to fetch certificates from Firestore, using local store:', err);
        }
      }

      const merged = Object.values(certMap).sort((a, b) => {
        const tA = new Date(a.createdAt || 0).getTime() || 0;
        const tB = new Date(b.createdAt || 0).getTime() || 0;
        return tB - tA;
      });

      try {
        localStorage.setItem(STORAGE_KEY_CERTIFICATES, JSON.stringify(merged));
      } catch (e) {}

      return merged;
    }

    async getCertificateById(certId) {
      if (!certId) return null;
      const cleanId = certId.trim().toUpperCase();
      const docId = this._certDocId(cleanId);

      // 1. Check Firestore `registrations/sbg_cert_<ID>` directly (authoritative cloud source)
      if (this.isFirebaseReady && this.firestore) {
        try {
          const doc = await this.firestore.collection('registrations').doc(docId).get();
          if (doc.exists) {
            const data = doc.data();
            this._cacheSingleCert(data);
            return data;
          }
        } catch (e) {
          console.warn('Firestore cert lookup error:', e);
        }
      }

      // 2. Fallback: Direct Firestore REST API lookup (works even if Firebase SDK wasn't ready)
      try {
        if (typeof fetch === 'function') {
          const restRes = await fetch(`https://firestore.googleapis.com/v1/projects/aws-sbg-skit/databases/(default)/documents/registrations/${encodeURIComponent(docId)}`);
          if (restRes.ok) {
            const restJson = await restRes.json();
            if (restJson && restJson.fields) {
              const decoded = this._decodeFirestoreFields(restJson.fields);
              if (decoded && decoded.id) {
                this._cacheSingleCert(decoded);
                return decoded;
              }
            }
          }
        }
      } catch (restErr) {}

      // 3. Check LocalStorage cache
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERTIFICATES);
        const localList = stored ? JSON.parse(stored) : [];
        const localFound = localList.find(c => c.id && c.id.toUpperCase() === cleanId);
        if (localFound) return localFound;
      } catch (e) {}

      // 4. Legacy fallback: check `certificates` collection & `data/certificates.json`
      if (this.isFirebaseReady && this.firestore) {
        try {
          const legacyDoc = await this.firestore.collection('certificates').doc(cleanId).get();
          if (legacyDoc.exists) {
            const data = legacyDoc.data();
            this._cacheSingleCert(data);
            return data;
          }
        } catch (e) {}
      }

      try {
        const resp = await fetch('data/certificates.json');
        if (resp.ok) {
          const staticList = await resp.json();
          if (Array.isArray(staticList)) {
            const match = staticList.find(c => c.id && c.id.toUpperCase() === cleanId);
            if (match) {
              this._cacheSingleCert(match);
              return match;
            }
          }
        }
      } catch (staticErr) {}

      return null;
    }

    _cacheSingleCert(certData) {
      if (!certData || !certData.id) return;
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERTIFICATES);
        const list = stored ? JSON.parse(stored) : [];
        const idx = list.findIndex(c => c.id && c.id.toUpperCase() === certData.id.toUpperCase());
        if (idx !== -1) list[idx] = { ...list[idx], ...certData };
        else list.unshift(certData);
        localStorage.setItem(STORAGE_KEY_CERTIFICATES, JSON.stringify(list));
      } catch (e) {}
    }

    async getCertificatesByEvent(eventId) {
      const all = await this.getCertificates();
      return all.filter(c => c.eventId === eventId);
    }

    async saveCertificate(certData) {
      if (!certData) throw new Error('Certificate data is required.');
      const now = new Date().toISOString();

      let certId = (certData.id || ('AWS-SBG-SKIT-' + new Date().getFullYear() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase())).toUpperCase();
      if (certId.startsWith('AWS-SBG-') && !certId.startsWith('AWS-SBG-SKIT-')) {
        certId = certId.replace('AWS-SBG-', 'AWS-SBG-SKIT-');
      }

      const desc = (certData.description || certData.eventDescription || '').trim();
      const dateStr = certData.eventDate || certData.issueDate || '';

      const normalizedCert = {
        id: certId,
        recordType: 'certificate',
        registrationId: certData.registrationId || '',
        attendeeId: certData.attendeeId || certData.registrationId || '',
        attendeeName: (certData.attendeeName || certData.fullName || 'Student Builder').trim(),
        attendeeEmail: (certData.attendeeEmail || certData.email || '').trim().toLowerCase(),
        attendeeRoll: (certData.attendeeRoll || certData.rollNumber || '').trim().toUpperCase(),
        attendeeBranch: certData.attendeeBranch || '',
        attendeeYear: certData.attendeeYear || '',
        eventId: certData.eventId || '',
        eventTitle: (certData.eventTitle || '').trim(),
        eventDate: dateStr,
        role: certData.role || 'participant',
        roleText: certData.roleText || '',
        description: desc,
        eventDescription: desc,
        customText: (certData.customText || '').trim(),
        templateKey: certData.templateKey || 'format1',
        issueDate: certData.issueDate || certData.eventDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        status: certData.status || 'generated',
        sentAt: certData.sentAt || null,
        createdAt: certData.createdAt || now,
        updatedAt: now
      };

      const certs = await this.getCertificates();
      const index = certs.findIndex(c => c.id.toUpperCase() === certId);
      if (index !== -1) {
        certs[index] = { ...certs[index], ...normalizedCert };
      } else {
        certs.unshift(normalizedCert);
      }

      localStorage.setItem(STORAGE_KEY_CERTIFICATES, JSON.stringify(certs));

      // 1. Save to Cloud Firestore (`registrations/sbg_cert_<ID>`) with REST fallback
      await this._syncCertToFirestore(normalizedCert);

      // 2. Persist to data/certificates.json via local server API
      try {
        if (typeof fetch === 'function') {
          fetch('/api/save-certificates', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ certificate: normalizedCert })
          }).catch(() => {});
        }
      } catch (e) {}

      return normalizedCert;
    }

    async saveCertificatesBatch(certList) {
      if (!Array.isArray(certList) || certList.length === 0) return [];
      const savedList = [];
      for (const item of certList) {
        const saved = await this.saveCertificate(item);
        savedList.push(saved);
      }
      return savedList;
    }

    async updateCertificateStatus(certId, status = 'sent') {
      const cleanId = (certId || '').trim().toUpperCase();
      const certs = await this.getCertificates();
      const index = certs.findIndex(c => c.id.toUpperCase() === cleanId);
      if (index === -1) return null;

      certs[index].status = status;
      if (status === 'sent') certs[index].sentAt = new Date().toISOString();
      certs[index].updatedAt = new Date().toISOString();

      localStorage.setItem(STORAGE_KEY_CERTIFICATES, JSON.stringify(certs));
      await this._syncCertToFirestore(certs[index]);

      return certs[index];
    }

    async deleteCertificate(certId) {
      const cleanId = (certId || '').trim().toUpperCase();
      let certs = await this.getCertificates();
      certs = certs.filter(c => c.id.toUpperCase() !== cleanId);
      localStorage.setItem(STORAGE_KEY_CERTIFICATES, JSON.stringify(certs));

      if (this.isFirebaseReady && this.firestore) {
        try {
          await this.firestore.collection('registrations').doc(this._certDocId(cleanId)).delete();
        } catch (e) {}
      }

      return { success: true };
    }

    getCertConfig() {
      try {
        const stored = localStorage.getItem(STORAGE_KEY_CERT_CONFIG);
        return stored ? JSON.parse(stored) : { defaultTemplate: 'format1' };
      } catch (e) {
        return { defaultTemplate: 'format1' };
      }
    }

    saveCertConfig(cfg) {
      localStorage.setItem(STORAGE_KEY_CERT_CONFIG, JSON.stringify(cfg));
      if (this.isFirebaseReady && this.firestore) {
        try {
          this.firestore.collection('settings').doc('cert_config').set(cfg, { merge: true });
        } catch (e) {}
      }
      return cfg;
    }
    getLiveVerifyBaseUrl() {
      if (typeof window !== 'undefined' && window.location) {
        const host = window.location.hostname;
        if (host && host !== 'localhost' && host !== '127.0.0.1' && !host.startsWith('192.168.') && !host.startsWith('10.') && !host.endsWith('.local')) {
          return window.location.origin;
        }
      }
      return 'https://aws-sbg-skit.vercel.app';
    }
  }

  // Export singleton to global scope
  window.AwsSbgEventsService = new EventsService();

})(window);
