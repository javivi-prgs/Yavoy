import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, Image, Modal, Alert, ActivityIndicator, StatusBar, Animated, PanResponder, TouchableWithoutFeedback, Keyboard, Platform, Dimensions, Switch, Appearance } from 'react-native';
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context';
import { Svg, Path, Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { styled, useColorScheme, NativeWindStyleSheet } from 'nativewind';
const StyledSafeAreaView = styled(RNSafeAreaView);
import AsyncStorage from '@react-native-async-storage/async-storage';

// ⚠️ CAMBIA ESTA IP POR LA DIRECCIÓN IPv4 DE TU ORDENADOR (ej. 192.168.1.XX) // UPDATE: YA ONLINE EN RENDER
const API_URL = 'https://yavoy-gype.onrender.com/api';


import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';

import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';


// Iconos (SVG)
const Icons = {
    Search: () => (
        <Svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </Svg>
    ),
    Clock: () => (
        <Svg className="h-4 w-4 mr-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </Svg>
    ),
    MapPin: () => (
        <Svg className="h-4 w-4 mr-1 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </Svg>
    ),
    Calendar: () => (
        <Svg className="h-4 w-4 mr-1 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h.01M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </Svg>
    ),
    UserGroup: () => (
        <Svg className="h-5 w-5 mr-1 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </Svg>
    ),
    Plus: () => (
        <Svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <Path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
        </Svg>
    ),
    Logout: () => (
        <Svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </Svg>
    ),
    Camera: () => (
        <Svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
        </Svg>
    ),
    ChevronDown: () => (
        <Svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </Svg>
    ),
    Discover: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-indigo-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </Svg>
    ),
    Profile: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-indigo-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </Svg>
    ),
    Settings: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-indigo-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </Svg>
    ),
    Messages: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-indigo-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </Svg>
    ),
    Trash: () => (
        <Svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </Svg>
    ),
    MyPlans: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-indigo-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
        </Svg>
    ),
    Filter: () => (
        <Svg className="h-5 w-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </Svg>
    )
};

const HOBBIES = ["Deporte", "Música", "Viajar", "Cine", "Lectura", "Cocina", "Videojuegos", "Fotografía", "Arte", "Fiesta", "Cultura", "Cita", "Otro"];

const CategoryImages = {
    'Deporte': require('./assets/categories/sports.jpg'),
    'Música': require('./assets/categories/music.jpg'),
    'Viajar': require('./assets/categories/travel.jpg'),
    'Fiesta': require('./assets/categories/party.jpg'),
    'Cultura': require('./assets/categories/culture.jpg'),
    'Gastronomía': require('./assets/categories/food.jpg'),
    'Cocina': require('./assets/categories/food.jpg'),
    'Cine': require('./assets/categories/cinema.jpg'),
    'Lectura': require('./assets/categories/reading.jpg'),
    'Videojuegos': require('./assets/categories/gaming.jpg'),
    'Fotografía': require('./assets/categories/photography.jpg'),
    'Arte': require('./assets/categories/art.jpg'),
    'Cita': require('./assets/categories/date.jpg'),
    'Default': require('./assets/categories/default.jpg')
};

const TABS = ['discover', 'messages', 'myplans', 'profile', 'settings'];

const App = () => {
    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState('login');
    const [currentTab, setCurrentTab] = useState('discover');
    const currentTabRef = useRef(currentTab);

    // Removed redundant useEffect for currentTabRef, handled in swipe reset useEffect now
    // but keeping ref update if needed elsewhere before swipe completes? 
    // Actually, let's keep it clean. The new useEffect handles both.
    // However, to avoid "concurrent" issues if used elsewhere, let's just leave the ref update logic near the usage or keep it simple.
    // The previous useEffect:
    /*
    useEffect(() => {
        currentTabRef.current = currentTab;
    }, [currentTab]);
    */
    // I will merge this into the new useEffect I added above. So I can remove this one to avoid double setting.


    const [adventures, setAdventures] = useState([]);
    const [loading, setLoading] = useState(false);
    const [initializing, setInitializing] = useState(true);
    const [error, setError] = useState(null);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);

    const [containerWidth, setContainerWidth] = useState(Dimensions.get('window').width);
    const containerWidthRef = useRef(containerWidth);

    useEffect(() => {
        containerWidthRef.current = containerWidth;
    }, [containerWidth]);

    const panX = useRef(new Animated.Value(0)).current;

    // Helper to get previous and next tabs
    const getTabNeighbors = (tab) => {
        const currentIndex = TABS.indexOf(tab);
        const prevIndex = (currentIndex - 1 + TABS.length) % TABS.length;
        const nextIndex = (currentIndex + 1) % TABS.length;
        return {
            prev: TABS[prevIndex],
            next: TABS[nextIndex]
        };
    };

    const swipePanResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => false,
            onMoveShouldSetPanResponder: (evt, gestureState) => {
                // Only capture horizontal swipes
                return Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dy) < 50;
            },
            onPanResponderMove: Animated.event([null, { dx: panX }], { useNativeDriver: false }),
            onPanResponderRelease: (_, gestureState) => {
                const { dx } = gestureState;
                const width = containerWidthRef.current;
                const threshold = width * 0.3; // Drag 30% to switch
                const current = currentTabRef.current; // Use ref to get fresh state

                if (dx > threshold) {
                    // Swipe Right -> Go to Prev Tab
                    Animated.timing(panX, {
                        toValue: width,
                        duration: 250,
                        useNativeDriver: false
                    }).start(() => {
                        const { prev } = getTabNeighbors(current);
                        setCurrentTab(prev);
                        // Reset is handled in useEffect
                    });
                } else if (dx < -threshold) {
                    // Swipe Left -> Go to Next Tab
                    Animated.timing(panX, {
                        toValue: -width,
                        duration: 250,
                        useNativeDriver: false
                    }).start(() => {
                        const { next } = getTabNeighbors(current);
                        setCurrentTab(next);
                        // Reset is handled in useEffect
                    });
                } else {
                    // Cancel Swipe -> Return to center
                    Animated.spring(panX, {
                        toValue: 0,
                        useNativeDriver: false
                    }).start();
                }
            }
        })
    ).current;

    // Reset panX when currentTab changes
    useEffect(() => {
        panX.setValue(0);
        currentTabRef.current = currentTab;
    }, [currentTab]);

    // Auth Mode Validation
    useEffect(() => {
        if (authMode === 'register') {
            if (!username.trim() || !age.trim() || !sex) {
                // simple validation
            }
        }
    }, [username, age, sex, authMode]);

    useEffect(() => {
        const keyboardDidShowListener = Keyboard.addListener(
            'keyboardDidShow',
            () => {
                setKeyboardVisible(true);
            }
        );
        const keyboardDidHideListener = Keyboard.addListener(
            'keyboardDidHide',
            () => {
                setKeyboardVisible(false);
            }
        );

        return () => {
            keyboardDidHideListener.remove();
            keyboardDidShowListener.remove();
        };
    }, []);

    // Initial Mock Data
    useEffect(() => {
        const mockAdventures = [
            {
                id: '1',
                title: 'Partido de Pádel',
                details: 'Buscamos 2 personas nivel medio para partido este jueves.',
                location: 'Padel Madrid Center',
                when: '14/12/2023 18:00',
                category: 'Deporte',
                creatorId: 'Carlos',
                timestamp: new Date(),
                participants: ['user1', 'user2'],
                maxParticipants: 4
            },
            {
                id: '2',
                title: 'Cine: Dune 2',
                details: 'Vamos a ver el estreno. Quedamos antes para tomar algo.',
                location: 'Cines Callao',
                when: '15/12/2023 20:00',
                category: 'Cine',
                creatorId: 'Ana',
                timestamp: new Date(Date.now() - 86400000),
                participants: ['user3'],
                maxParticipants: null
            }
        ];
        setAdventures(mockAdventures);
    }, []);

    // Auth Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [age, setAge] = useState('');
    const [sex, setSex] = useState('Hombre'); // Hombre, Mujer, Otro
    const [messages, setMessages] = useState([]); // Mock messages
    const [plans, setPlans] = useState([]); // Plans from Firestore
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [isFiltersModalVisible, setFiltersModalVisible] = useState(false);
    const [filterMinParticipants, setFilterMinParticipants] = useState('');
    const [filterMaxParticipants, setFilterMaxParticipants] = useState('');
    const [isCategoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
    const [isCreateModalVisible, setCreateModalVisible] = useState(false);
    const [newPlanTitle, setNewPlanTitle] = useState('');
    const [newPlanDesc, setNewPlanDesc] = useState('');
    const [newPlanLocation, setNewPlanLocation] = useState('');
    const [newPlanDate, setNewPlanDate] = useState(new Date());
    const [newPlanMaxParticipants, setNewPlanMaxParticipants] = useState('');
    const [newPlanCategory, setNewPlanCategory] = useState(HOBBIES[0]);
    const [customCategory, setCustomCategory] = useState('');
    const [showDatePicker, setShowDatePicker] = useState(false);
    // Profile Edit States
    const [profileImage, setProfileImage] = useState(null);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [description, setDescription] = useState('');
    const [hobby, setHobby] = useState('');
    const [customHobby, setCustomHobby] = useState('');
    const [isHobbyPickerOpen, setIsHobbyPickerOpen] = useState(false);
    const [savedHobbies, setSavedHobbies] = useState([]);
    const [currentProfilePage, setCurrentProfilePage] = useState(0);
    const [isPreviewVisible, setPreviewVisible] = useState(false);

    const [newAdventure, setNewAdventure] = useState({ title: '', details: '', location: '', when: '', category: 'Ocio', maxParticipants: '' });
    const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);

    // Chat State
    const [selectedChatPlan, setSelectedChatPlan] = useState(null);
    const [chatMessages, setChatMessages] = useState([]);
    const [chatInput, setChatInput] = useState('');
    const scrollViewRef = useRef();

    // My Plans Tabs State
    const [myPlansTab, setMyPlansTab] = useState('created');
    const myPlansScrollRef = useRef();

    useEffect(() => {
        if (!selectedChatPlan) return;

        const fetchMessages = async () => {
            try {
                const token = await AsyncStorage.getItem('token');
                const response = await fetch(`${API_URL}/plans/${selectedChatPlan.id}/messages`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    const mappedMessages = data.map(m => ({ ...m, id: m._id }));
                    setChatMessages(mappedMessages);
                }
            } catch (err) {
                console.error("Error fetching messages:", err);
            }
        };

        fetchMessages();
        const intervalId = setInterval(fetchMessages, 3000); // Polling every 3 seconds

        return () => clearInterval(intervalId);
    }, [selectedChatPlan]);

    const handleSendMessage = async () => {
        if (!chatInput.trim() || !user || !selectedChatPlan) return;

        try {
            const token = await AsyncStorage.getItem('token');
            const response = await fetch(`${API_URL}/plans/${selectedChatPlan.id}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ text: chatInput })
            });

            if (!response.ok) throw new Error("Error enviando mensaje");

            setChatInput('');
        } catch (error) {
            console.error("Error sending message:", error);
            Alert.alert("Error", "No se pudo enviar el mensaje");
        }
    };

    // Map State
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [mapRegion, setMapRegion] = useState({
        latitude: 40.416775,
        longitude: -3.703790,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
    });
    const [tempLocation, setTempLocation] = useState(null);

    // Animation State
    const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
    const successScale = useRef(new Animated.Value(0)).current;
    const successOpacity = useRef(new Animated.Value(0)).current;

    // Detail View State
    const [selectedAdventure, setSelectedAdventure] = useState(null);
    const [selectedUserProfile, setSelectedUserProfile] = useState(null);
    const screenHeight = Dimensions.get('window').height;
    const slideAnim = useRef(new Animated.Value(screenHeight)).current;
    const profileSlideAnim = useRef(new Animated.Value(screenHeight)).current;

    useEffect(() => {
        if (selectedAdventure) {
            Animated.spring(slideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }).start();
        }
    }, [selectedAdventure]);

    useEffect(() => {
        if (selectedUserProfile) {
            Animated.spring(profileSlideAnim, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }).start();
        }
    }, [selectedUserProfile]);

    const closeModal = () => {
        Animated.timing(slideAnim, { toValue: screenHeight, duration: 250, useNativeDriver: true }).start(() => setSelectedAdventure(null));
    };

    const closeProfileModal = () => {
        Animated.timing(profileSlideAnim, { toValue: screenHeight, duration: 250, useNativeDriver: true }).start(() => setSelectedUserProfile(null));
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return gestureState.dy > 5;
            },
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    slideAnim.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 150 || gestureState.vy > 0.5) {
                    closeModal();
                } else {
                    Animated.spring(slideAnim, {
                        toValue: 0,
                        useNativeDriver: true,
                        bounciness: 4
                    }).start();
                }
            },
        })
    ).current;

    const profilePanResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onMoveShouldSetPanResponder: (_, gestureState) => {
                return gestureState.dy > 5;
            },
            onPanResponderMove: (_, gestureState) => {
                if (gestureState.dy > 0) {
                    profileSlideAnim.setValue(gestureState.dy);
                }
            },
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 150 || gestureState.vy > 0.5) {
                    closeProfileModal();
                } else {
                    Animated.spring(profileSlideAnim, {
                        toValue: 0,
                        useNativeDriver: true,
                        bounciness: 4
                    }).start();
                }
            },
        })
    ).current;

    const openMap = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permiso denegado', 'Necesitamos permiso para acceder a tu ubicación');
            return;
        }

        let location = await Location.getCurrentPositionAsync({});
        setMapRegion({
            ...mapRegion,
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        });
        setIsMapOpen(true);
    };

    const handleConfirmLocation = async () => {
        if (tempLocation) {
            try {
                let reverseGeocode = await Location.reverseGeocodeAsync({
                    latitude: tempLocation.latitude,
                    longitude: tempLocation.longitude
                });

                if (reverseGeocode.length > 0) {
                    const address = reverseGeocode[0];
                    const locationName = `${address.street || address.name || ''}, ${address.city || ''}`;
                    setNewAdventure(prev => ({ ...prev, location: locationName }));
                } else {
                    setNewAdventure(prev => ({ ...prev, location: `${tempLocation.latitude.toFixed(4)}, ${tempLocation.longitude.toFixed(4)}` }));
                }
            } catch (error) {
                setNewAdventure(prev => ({ ...prev, location: `${tempLocation.latitude.toFixed(4)}, ${tempLocation.longitude.toFixed(4)}` }));
            }
        }
        setIsMapOpen(false);
    };

    // Date Picker State
    const [date, setDate] = useState(new Date());
    const [mode, setMode] = useState('date');
    const [showPicker, setShowPicker] = useState(false);

    const onDateChange = (event, selectedDate) => {
        const currentDate = selectedDate || newPlanDate;
        setShowPicker(Platform.OS === 'ios');
        setNewPlanDate(currentDate);

        if (event.type === 'set' || Platform.OS === 'ios') {
            // No sequential switching anymore
            if (Platform.OS !== 'ios') setShowPicker(false);
        } else {
            setShowPicker(false);
        }
    };

    const showDatepicker = () => {
        setMode('date');
        setShowPicker(true);
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    };

    const handleSaveProfile = async () => {
        if (!user) return;
        setLoading(true);

        const currentHobby = hobby === 'Otro' ? customHobby : hobby;
        let updatedHobbies = [...savedHobbies];
        if (currentHobby && !savedHobbies.includes(currentHobby)) {
            if (savedHobbies.length < 15) {
                updatedHobbies = [...savedHobbies, currentHobby];
                setSavedHobbies(updatedHobbies);
            } else {
                Alert.alert("Límite alcanzado", "No puedes añadir más de 15 hobbies.");
            }
        }

        try {
            const token = await AsyncStorage.getItem('token');
            const response = await fetch(`${API_URL}/users/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    username, firstName, lastName, bio: description, hobbies: updatedHobbies, photoURL: profileImage
                })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Error guardando perfil');

            setUser(prev => ({
                ...prev,
                username: username,
                photoURL: profileImage
            }));

            Alert.alert("Perfil Actualizado", "Tus datos se han guardado correctamente.");
        } catch (e) {
            console.error("Error saving profile:", e);
            Alert.alert("Error", "No se pudo guardar el perfil: " + e.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async () => {
        if (!email || !password) {
            setError("Por favor ingresa correo y contraseña");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error en el login');
            }

            await AsyncStorage.setItem('token', data.token);
            setUser({
                uid: data.user.id,
                email: data.user.email,
                username: data.user.username,
                photoURL: data.user.photoURL
            });
            setAuthMode('app');
        } catch (e) {
            setError(e.message);
            setLoading(false);
        }
    };

    const handleRegister = async () => {
        if (!email || !password || !age || !username) {
            setError("Por favor completa todos los campos");
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, username, age, sex })
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error en el registro');
            }

            await AsyncStorage.setItem('token', data.token);
            setUser({
                uid: data.user.id,
                email: data.user.email,
                username: data.user.username,
                photoURL: data.user.photoURL
            });
            setAuthMode('app');
        } catch (e) {
            setError(e.message);
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem('token');
            setUser(null);
            setAuthMode('login');
        } catch (e) {
            console.error("Error signing out: ", e);
        }
    };

    // Session Persistence Local
    useEffect(() => {
        const loadUser = async () => {
            try {
                const token = await AsyncStorage.getItem('token');
                if (token) {
                    const response = await fetch(`${API_URL}/auth/me`, {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (response.ok) {
                        const userData = await response.json();
                        setUser({
                            uid: userData._id,
                            email: userData.email,
                            username: userData.username,
                            photoURL: userData.photoURL
                        });

                        setUsername(userData.username || '');
                        setFirstName(userData.firstName || '');
                        setLastName(userData.lastName || '');
                        setDescription(userData.bio || '');
                        setSavedHobbies(userData.hobbies || []);
                        setProfileImage(userData.photoURL || null);

                        setAuthMode('app');
                    } else {
                        await AsyncStorage.removeItem('token');
                        setAuthMode('login');
                    }
                } else {
                    setAuthMode('login');
                }
            } catch (error) {
                console.error("Error cargando sesión:", error);
                setAuthMode('login');
            } finally {
                setLoading(false);
            }
        };
        loadUser().finally(() => {
            setInitializing(false);
        });
    }, []);

    // Fetch Plans from Backend
    const fetchPlans = useCallback(async () => {
        try {
            const token = await AsyncStorage.getItem('token');
            const response = await fetch(`${API_URL}/plans`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                const mappedPlans = data.map(p => ({ ...p, id: p._id }));
                setPlans(mappedPlans);
            }
        } catch (err) {
            console.error("Error fetching plans:", err);
        }
    }, []);

    useEffect(() => {
        if (authMode === 'app') {
            fetchPlans();
            const intervalId = setInterval(fetchPlans, 10000); // Polling plans every 10s
            return () => clearInterval(intervalId);
        }
    }, [authMode, fetchPlans]);

    const handleCreatePlan = async () => {
        if (!newPlanTitle || !newPlanDesc) {
            Alert.alert("Error", "Por favor completa el título y la descripción");
            return;
        }

        if (!user) {
            Alert.alert("Error", "No estás autenticado");
            return;
        }

        try {
            const token = await AsyncStorage.getItem('token');
            const response = await fetch(`${API_URL}/plans`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title: newPlanTitle,
                    description: newPlanDesc,
                    location: newPlanLocation,
                    date: newPlanDate.toISOString(),
                    category: newPlanCategory === 'Otro' ? (customCategory.trim() || 'Otro') : newPlanCategory,
                    maxParticipants: newPlanMaxParticipants ? parseInt(newPlanMaxParticipants) : null
                })
            });

            if (!response.ok) throw new Error("Error crando plan");

            setCreateModalVisible(false);
            setNewPlanTitle('');
            setNewPlanDesc('');
            setNewPlanLocation('');
            setNewPlanMaxParticipants('');
            setNewPlanCategory(HOBBIES[0]);
            setCustomCategory('');
            fetchPlans(); // Refresh lists
            Alert.alert("¡Éxito!", "Plan creado correctamente");
        } catch (e) {
            console.error("Error creating plan:", e);
            Alert.alert("Error", "No se pudo crear el plan: " + e.message);
        }
    };




    const handleViewProfile = async (uid) => {
        if (!uid) return;
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('token');
            const response = await fetch(`${API_URL}/users/${uid}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (response.ok) {
                const data = await response.json();
                setSelectedUserProfile({ uid: uid, ...data });
            } else {
                Alert.alert("Error", "No se encontró el perfil del usuario.");
            }
        } catch (e) {
            console.error("Error fetching profile:", e);
            Alert.alert("Error", "Error al cargar perfil.");
        } finally {
            setLoading(false);
        }
    };

    const handleCancelPlan = async (plan) => {
        if (!user) return;

        try {
            const token = await AsyncStorage.getItem('token');
            const isCreator = plan.createdBy === user.uid;

            if (isCreator && plan.participants.length <= 1) {
                // Creator and alone: delete plan
                const res = await fetch(`${API_URL}/plans/${plan.id}`, {
                    method: 'DELETE',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!res.ok) throw new Error("Error borrando el plan");
                Alert.alert("Plan Eliminado", "Tu plan ha sido borrado exitosamente.");
            } else {
                // Leave plan
                const res = await fetch(`${API_URL}/plans/${plan.id}/join`, {
                    method: 'PUT',
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (!res.ok) throw new Error("Error saliendo del plan");
                Alert.alert("Plan Abandonado", "Has salido del plan.");
            }
            fetchPlans();
        } catch (e) {
            console.error("Error cancelling plan:", e);
            Alert.alert("Error", "No se pudo cancelar el plan: " + e.message);
        }
    };

    const handleToggleJoin = async (plan) => {
        if (!user) {
            Alert.alert("Error", "Debes iniciar sesión para apuntarte");
            return;
        }

        try {
            const token = await AsyncStorage.getItem('token');
            const res = await fetch(`${API_URL}/plans/${plan.id}/join`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || "Error uniendote al plan");
            }

            const isJoined = plan.participants.includes(user.uid);
            if (isJoined) {
                Alert.alert("Aviso", "Te has desapuntado del plan");
            } else {
                Alert.alert("¡Genial!", "Te has unido al plan");
            }
            fetchPlans();
        } catch (e) {
            console.error("Error toggling join:", e);
            Alert.alert("Error", "No se pudo actualizar tu estado: " + e.message);
        }
    };

    const handleCreate = async () => {
        if (!user) return;
        // Mock create action - now replaced by modal
        setCreateModalVisible(true);
        if (newAdventure.maxParticipants) {
            const limit = parseInt(newAdventure.maxParticipants);
            if (isNaN(limit) || limit < 2 || limit > 30) {
                Alert.alert("Límite no válido", "El número de participantes debe estar entre 2 y 30.");
                return;
            }
        }

        setLoading(true);
        // Simulate Database Create
        setTimeout(() => {
            const newAdv = {
                id: Date.now().toString(),
                title: newAdventure.title,
                details: newAdventure.details,
                location: newAdventure.location,
                when: newAdventure.when,
                category: newAdventure.category,
                creatorId: user.username,
                timestamp: new Date(),
                participants: [user.uid],
                maxParticipants: newAdventure.maxParticipants ? parseInt(newAdventure.maxParticipants) : null
            };
            setAdventures(prev => [newAdv, ...prev]);
            setNewAdventure({ title: '', details: '', location: '', when: '', category: 'Ocio', maxParticipants: '' });
            setLoading(false);
            // Switch to discover tab? optional
        }, 500);
    };

    const handleToggle = useCallback(async (advId, participants, maxParticipants) => {
        if (!user) return;
        const isParticipating = participants.includes(user.uid);

        if (!isParticipating && maxParticipants && participants.length >= maxParticipants) {
            Alert.alert("Plan Completo", "Lo sentimos, este plan ya ha alcanzado el número máximo de participantes.");
            return;
        }

        // Optimistic UI Update for Local State
        setAdventures(prevAdventures => {
            return prevAdventures.map(adv => {
                if (adv.id === advId) {
                    let newParticipants;
                    if (isParticipating) {
                        newParticipants = adv.participants.filter(p => p !== user.uid);
                    } else {
                        newParticipants = [...adv.participants, user.uid];
                    }
                    return { ...adv, participants: newParticipants };
                }
                return adv;
            });
        });

        if (!isParticipating) {
            // Trigger Success Animation
            setShowSuccessAnimation(true);
            Animated.parallel([
                Animated.spring(successScale, { toValue: 1, friction: 6, useNativeDriver: true }),
                Animated.timing(successOpacity, { toValue: 1, duration: 300, useNativeDriver: true })
            ]).start();
            setTimeout(() => {
                Animated.parallel([
                    Animated.timing(successOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
                    Animated.spring(successScale, { toValue: 0, useNativeDriver: true })
                ]).start(() => setShowSuccessAnimation(false));
            }, 2500);
        }

    }, [user]);

    // --- VISTAS ---

    const handleScroll = (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        const roundIndex = Math.round(index);
        if (currentProfilePage !== roundIndex) {
            setCurrentProfilePage(roundIndex);
        }
    };

    const renderProfile = () => (
        <View className="flex-1 bg-white dark:bg-black">
            <ScrollView className="flex-1">
                <View className="p-6">
                    {/* Profile Image */}
                    <View className="items-center mb-8">
                        <TouchableOpacity onPress={pickImage} className="relative">
                            <View className="w-32 h-32 rounded-full bg-gray-200 overflow-hidden border-4 border-white shadow-sm items-center justify-center">
                                {profileImage ? (
                                    <Image source={{ uri: profileImage }} className="w-full h-full" />
                                ) : (
                                    <Svg className="w-full h-full text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                        <Path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </Svg>
                                )}
                            </View>
                            <View className="absolute bottom-0 right-0 bg-indigo-500 p-2 rounded-full border-2 border-white">
                                <Icons.Camera />
                            </View>
                        </TouchableOpacity>
                        {profileImage && (
                            <TouchableOpacity
                                onPress={() => setProfileImage(null)}
                                className="absolute bottom-0 left-0 bg-rose-500 p-2 rounded-full border-2 border-white"
                            >
                                <Icons.Trash />
                            </TouchableOpacity>
                        )}
                    </View>

                    <View className="space-y-5">
                        {/* Username */}
                        <View>
                            <Text className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Nombre de usuario</Text>
                            <TextInput
                                value={username}
                                onChangeText={setUsername}
                                className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-800 dark:text-white"
                            />
                        </View>

                        {/* Name & Last Name */}
                        <View className="flex-row gap-3">
                            <View className="flex-1">
                                <Text className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Nombre</Text>
                                <TextInput
                                    value={firstName}
                                    onChangeText={setFirstName}
                                    placeholder="Tu nombre"
                                    placeholderTextColor="#9CA3AF"
                                    className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-800 dark:text-white"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Apellidos</Text>
                                <TextInput
                                    value={lastName}
                                    onChangeText={setLastName}
                                    placeholder="Tus apellidos"
                                    placeholderTextColor="#9CA3AF"
                                    className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 text-gray-800 dark:text-white"
                                />
                            </View>
                        </View>

                        {/* Description */}
                        <View>
                            <View className="flex-row justify-between mb-1">
                                <Text className="text-xs font-bold text-gray-500 uppercase">Descripción</Text>
                                <Text className={`text-xs font-bold ${description.length > 500 ? 'text-rose-500' : 'text-gray-400'}`}>
                                    {description.length}/500
                                </Text>
                            </View>
                            <TextInput
                                multiline
                                numberOfLines={4}
                                value={description}
                                onChangeText={text => text.length <= 500 && setDescription(text)}
                                placeholder="Cuéntanos algo sobre ti..."
                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-800"
                                style={{ textAlignVertical: 'top' }}
                            />
                        </View>

                        {/* Hobbies */}
                        <View className="z-50">
                            <Text className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Hobby Principal</Text>
                            <TouchableOpacity
                                onPress={() => setIsHobbyPickerOpen(!isHobbyPickerOpen)}
                                className="w-full bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3 flex-row justify-between items-center"
                            >
                                <Text className={hobby ? "text-gray-800 dark:text-white" : "text-gray-400"}>{hobby || "Selecciona un hobby"}</Text>
                                <Icons.ChevronDown />
                            </TouchableOpacity>

                            {isHobbyPickerOpen && (
                                <View className="mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg z-50 max-h-48">
                                    <ScrollView nestedScrollEnabled>
                                        {HOBBIES.map((h) => (
                                            <TouchableOpacity
                                                key={h}
                                                onPress={() => {
                                                    setHobby(h);
                                                    setIsHobbyPickerOpen(false);
                                                }}
                                                className="px-4 py-3 border-b border-gray-100 last:border-0 active:bg-gray-50"
                                            >
                                                <Text className="text-gray-700">{h}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </ScrollView>
                                </View>
                            )}

                            {hobby === 'Otro' && (
                                <TextInput
                                    value={customHobby}
                                    onChangeText={setCustomHobby}
                                    placeholder="¿Cuál es tu hobby?"
                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 mt-2 text-gray-800"
                                />
                            )}
                        </View>

                        {/* Action Buttons */}
                        <View className="mt-4 mb-10 space-y-4">
                            <TouchableOpacity
                                onPress={() => setPreviewVisible(true)}
                                className="w-full bg-indigo-50 dark:bg-slate-800 py-4 rounded-xl border border-indigo-100 dark:border-slate-700"
                            >
                                <Text className="text-indigo-600 dark:text-indigo-400 text-center font-bold text-lg">Visualizar mi perfil</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleSaveProfile}
                                disabled={loading}
                                className="w-full bg-indigo-600 py-4 rounded-xl shadow-lg shadow-indigo-200"
                            >
                                {loading ? <ActivityIndicator color="white" /> : (
                                    <Text className="text-white text-center font-bold text-lg">Guardar Perfil</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Profile Preview Modal */}
            <Modal
                animationType="slide"
                visible={isPreviewVisible}
                onRequestClose={() => setPreviewVisible(false)}
            >
                <StyledSafeAreaView className="flex-1 bg-white dark:bg-black">
                    <View className="px-6 py-4 border-b border-gray-100 flex-row justify-between items-center">
                        <Text className="text-xl font-bold text-gray-800">Vista Previa</Text>
                        <TouchableOpacity onPress={() => setPreviewVisible(false)} className="bg-gray-100 p-2 rounded-full">
                            <Text className="font-bold text-gray-600">✕</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView className="flex-1">
                        <View className="p-6 flex-1 justify-center">
                            <View className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg border border-gray-200 dark:border-zinc-800 p-8">
                                <Text className="text-lg font-bold text-gray-800 dark:text-white mb-6 text-center">Así te verán los demás</Text>
                                <View className="items-center">
                                    <View className="w-32 h-32 rounded-full bg-gray-200 overflow-hidden mb-4 border-4 border-indigo-100">
                                        {profileImage ? (
                                            <Image source={{ uri: profileImage }} className="w-full h-full" />
                                        ) : (
                                            <Svg className="w-full h-full text-gray-400 p-4" fill="currentColor" viewBox="0 0 24 24">
                                                <Path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                                            </Svg>
                                        )}
                                    </View>
                                    <Text className="text-2xl font-black text-gray-800 dark:text-white mb-1">{firstName || 'Nombre'} {lastName || ''}</Text>
                                    <Text className="text-sm text-indigo-600 font-bold mb-4">@{username || 'usuario'}</Text>

                                    <View className="bg-gray-50 dark:bg-slate-700 p-4 rounded-xl w-full mb-6">
                                        <Text className="text-gray-600 dark:text-gray-200 text-center italic leading-relaxed">"{description || 'Sin descripción'}"</Text>
                                    </View>

                                    <View className="flex-row flex-wrap justify-center gap-2">
                                        {savedHobbies.map((h, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                onPress={() => {
                                                    Alert.alert(
                                                        "Eliminar Hobby",
                                                        `¿Quieres eliminar "${h}" de tu lista?`,
                                                        [
                                                            { text: "Cancelar", style: "cancel" },
                                                            {
                                                                text: "Eliminar",
                                                                style: "destructive",
                                                                onPress: () => setSavedHobbies(savedHobbies.filter((_, i) => i !== index))
                                                            }
                                                        ]
                                                    );
                                                }}
                                                className="bg-teal-50 px-4 py-1.5 rounded-full border border-teal-200 shadow-sm"
                                            >
                                                <Text className="text-teal-700 text-xs font-bold tracking-wide">{h} ✕</Text>
                                            </TouchableOpacity>
                                        ))}
                                        {savedHobbies.length === 0 && (
                                            <Text className="text-gray-400 text-xs">Añade hobbies guardando tu perfil</Text>
                                        )}
                                    </View>
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={() => setPreviewVisible(false)}
                                className="mt-10 bg-gray-200 dark:bg-slate-800 py-3 px-8 rounded-full self-center"
                            >
                                <Text className="text-gray-600 dark:text-gray-300 font-bold">Cerrar Vista Previa</Text>
                            </TouchableOpacity>
                        </View>
                    </ScrollView>
                </StyledSafeAreaView>
            </Modal>
        </View>
    );

    const renderDiscover = () => (
        <View className="flex-1 bg-white dark:bg-black">
            {/* Header & Filter Button */}
            <View className="px-4 py-4 border-b border-gray-100 dark:border-zinc-900 flex-row justify-between items-center bg-white dark:bg-black">
                <Text className="text-2xl font-bold text-gray-800 dark:text-white">Descubre</Text>

                <TouchableOpacity
                    onPress={() => setFiltersModalVisible(true)}
                    className={`flex-row items-center px-4 py-2 rounded-full border ${selectedCategory !== 'Todos' ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-gray-200'} dark:bg-zinc-800 dark:border-zinc-700 shadow-sm`}
                >
                    <Icons.Filter />
                    <Text className={`ml-2 font-bold ${selectedCategory !== 'Todos' ? 'text-indigo-600' : 'text-gray-600 dark:text-gray-300'}`}>
                        {selectedCategory === 'Todos' ? 'Filtros' : selectedCategory}
                    </Text>
                    {selectedCategory !== 'Todos' && (
                        <TouchableOpacity
                            onPress={() => setSelectedCategory('Todos')}
                            className="ml-2 bg-indigo-200 rounded-full p-0.5"
                        >
                            <Text className="text-indigo-700 text-xs font-bold px-1">✕</Text>
                        </TouchableOpacity>
                    )}
                </TouchableOpacity>
            </View>

            {/* Filters Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={isFiltersModalVisible}
                onRequestClose={() => setFiltersModalVisible(false)}
            >
                <TouchableOpacity
                    className="flex-1 bg-black/50 justify-center items-center p-4"
                    activeOpacity={1}
                    onPress={() => setFiltersModalVisible(false)}
                >
                    <TouchableWithoutFeedback>
                        <View className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-3xl p-6 shadow-2xl">
                            <View className="flex-row justify-between items-center mb-6">
                                <Text className="text-xl font-bold text-gray-800 dark:text-white">Filtros Avanzados</Text>
                                <TouchableOpacity onPress={() => setFiltersModalVisible(false)} className="bg-gray-100 dark:bg-zinc-800 p-2 rounded-full">
                                    <Text className="text-gray-500 font-bold">✕</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Category Dropdown */}
                            <View className="mb-6 z-50">
                                <Text className="text-sm font-bold text-gray-500 mb-2 uppercase">Categoría</Text>
                                <TouchableOpacity
                                    onPress={() => setCategoryDropdownOpen(!isCategoryDropdownOpen)}
                                    className="flex-row justify-between items-center bg-gray-50 dark:bg-zinc-800 p-4 rounded-xl border border-gray-100 dark:border-zinc-700"
                                >
                                    <Text className="text-gray-800 dark:text-white font-medium">{selectedCategory}</Text>
                                    <Icons.ChevronDown />
                                </TouchableOpacity>

                                {isCategoryDropdownOpen && (
                                    <View className="bg-white dark:bg-zinc-800 rounded-xl shadow-xl border border-gray-100 dark:border-zinc-700 max-h-48 mt-2">
                                        <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                                            {['Todos', ...HOBBIES.filter(h => h !== 'Otro' && ['Fiesta', 'Deporte', 'Cultura', 'Gastronomía'].includes(h)), ...HOBBIES.filter(h => !['Fiesta', 'Deporte', 'Cultura', 'Gastronomía', 'Otro'].includes(h)), 'Otro'].map((cat, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    onPress={() => {
                                                        setSelectedCategory(cat);
                                                        setCategoryDropdownOpen(false);
                                                    }}
                                                    className="px-4 py-3 border-b border-gray-50 dark:border-zinc-700 last:border-0 active:bg-gray-50 dark:active:bg-zinc-700"
                                                >
                                                    <Text className={`font-medium ${selectedCategory === cat ? 'text-indigo-600' : 'text-gray-700 dark:text-gray-300'}`}>
                                                        {cat}
                                                    </Text>
                                                </TouchableOpacity>
                                            ))}
                                        </ScrollView>
                                    </View>
                                )}
                            </View>

                            {/* Participant Range */}
                            <View className="mb-6 z-10">
                                <Text className="text-sm font-bold text-gray-500 mb-2 uppercase">Cantidad de Personas</Text>
                                <View className="flex-row gap-4">
                                    <View className="flex-1">
                                        <TextInput
                                            className="w-full bg-gray-50 dark:bg-zinc-800 p-4 rounded-xl text-gray-800 dark:text-white border border-gray-100 dark:border-zinc-700 text-center"
                                            placeholder="Mín"
                                            placeholderTextColor="#9CA3AF"
                                            keyboardType="numeric"
                                            value={filterMinParticipants}
                                            onChangeText={setFilterMinParticipants}
                                        />
                                    </View>
                                    <View className="justify-center">
                                        <Text className="text-gray-400 font-bold">-</Text>
                                    </View>
                                    <View className="flex-1">
                                        <TextInput
                                            className="w-full bg-gray-50 dark:bg-zinc-800 p-4 rounded-xl text-gray-800 dark:text-white border border-gray-100 dark:border-zinc-700 text-center"
                                            placeholder="Máx"
                                            placeholderTextColor="#9CA3AF"
                                            keyboardType="numeric"
                                            value={filterMaxParticipants}
                                            onChangeText={setFilterMaxParticipants}
                                        />
                                    </View>
                                </View>
                            </View>

                            <TouchableOpacity
                                onPress={() => setFiltersModalVisible(false)}
                                className="w-full bg-indigo-600 py-4 rounded-xl shadow-lg shadow-indigo-200"
                            >
                                <Text className="text-white text-center font-bold text-lg">Ver Resultados</Text>
                            </TouchableOpacity>

                        </View>
                    </TouchableWithoutFeedback>
                </TouchableOpacity>
            </Modal>

            {/* Plans List */}
            <ScrollView className="flex-1 px-4 pt-4">
                <Text className="text-xl font-bold text-gray-800 dark:text-white mb-4">Planes Cerca de Ti</Text>

                {(() => {
                    const filteredPlans = plans.filter(p => {
                        const matchesCategory = selectedCategory === 'Todos' || p.category === selectedCategory;

                        // Filter by Max Capacity (not current participants)
                        const capacity = p.maxParticipants; // null means unlimited/infinity

                        let matchesMin = true;
                        if (filterMinParticipants !== '') {
                            const minVal = parseInt(filterMinParticipants);
                            // If capacity is unlimited (null), it definitely meets any finite minimum
                            // If capacity is defined, it must be >= min
                            matchesMin = capacity === null || capacity >= minVal;
                        }

                        let matchesMax = true;
                        if (filterMaxParticipants !== '') {
                            const maxVal = parseInt(filterMaxParticipants);
                            // If capacity is unlimited (null), it CANNOT be <= a finite max (e.g. Infinity <= 10 is false)
                            // If capacity is defined, it must be <= max
                            matchesMax = capacity !== null && capacity <= maxVal;
                        }

                        // Hide if full (unless I am in it)
                        const currentParticipants = p.participants.length;
                        const isFull = capacity !== null && currentParticipants >= capacity;
                        const amIParticipant = p.participants.includes(user?.uid);

                        const isVisible = !isFull || amIParticipant;

                        return matchesCategory && matchesMin && matchesMax && isVisible;
                    });

                    if (filteredPlans.length === 0) {
                        return (
                            <View className="py-10 items-center">
                                <Text className="text-gray-500 text-center mb-2">No encontramos planes con esos filtros.</Text>
                                <TouchableOpacity onPress={() => {
                                    setSelectedCategory('Todos');
                                    setFilterMinParticipants('');
                                    setFilterMaxParticipants('');
                                }}>
                                    <Text className="text-indigo-500 font-bold">Limpiar filtros</Text>
                                </TouchableOpacity>
                            </View>
                        );
                    }

                    return filteredPlans.map((plan) => (
                        <TouchableOpacity
                            key={plan.id}
                            onPress={() => setSelectedAdventure(plan)}
                            className="bg-white dark:bg-zinc-900 rounded-2xl mb-4 shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden"
                        >
                            <Image
                                source={CategoryImages[plan.category] || CategoryImages.Default}
                                className="w-full h-40"
                            />
                            <View className="p-4">
                                <View className="flex-row justify-between items-start">
                                    <View className="flex-1">
                                        <Text className="text-lg font-bold text-gray-800 dark:text-white mb-1">{plan.title}</Text>
                                        <View className="flex-row items-center mb-2">
                                            <Icons.Clock />
                                            <Text className="text-gray-500 dark:text-gray-400 text-xs ml-1">
                                                {new Date(plan.date).toLocaleDateString()} - {new Date(plan.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </Text>
                                            <View className="ml-3 flex-row items-center">
                                                <Icons.UserGroup />
                                                <Text className="text-gray-500 dark:text-gray-400 text-xs ml-1">
                                                    {plan.participants.length}
                                                    {plan.maxParticipants ? `/${plan.maxParticipants}` : ''}
                                                </Text>
                                            </View>
                                        </View>
                                    </View>
                                    <View className="bg-indigo-100 dark:bg-indigo-900/30 px-2 py-1 rounded-lg">
                                        <Text className="text-indigo-600 dark:text-indigo-400 text-xs font-bold">Nuevo</Text>
                                    </View>
                                </View>

                                <Text className="text-gray-600 dark:text-gray-300 text-sm mb-3" numberOfLines={2}>
                                    {plan.description}
                                </Text>

                                <View className="flex-row justify-between items-center pt-3 border-t border-gray-50 dark:border-zinc-800">
                                    <View className="flex-row items-center">
                                        <View className="w-6 h-6 bg-gray-200 rounded-full items-center justify-center mr-2">
                                            <Text className="text-xs">👤</Text>
                                        </View>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400">Por {plan.creatorName || 'Anónimo'}</Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => handleToggleJoin(plan)}
                                        className={`${plan.participants.includes(user?.uid) ? 'bg-red-100' : 'bg-indigo-600'} px-4 py-2 rounded-lg`}
                                    >
                                        <Text className={`${plan.participants.includes(user?.uid) ? 'text-red-600' : 'text-white'} text-xs font-bold`}>
                                            {plan.participants.includes(user?.uid) ? 'Salir' : 'Apuntarme'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        </TouchableOpacity>
                    ));
                })()}
                <View className="h-24" />
            </ScrollView>

            {/* Floating Action Button */}
            <TouchableOpacity
                onPress={() => setCreateModalVisible(true)}
                className="absolute bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full items-center justify-center shadow-lg shadow-indigo-300 elevation-5"
            >
                <Text className="text-white text-3xl mb-1">+</Text>
            </TouchableOpacity>

            {/* Create Plan Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={isCreateModalVisible}
                onRequestClose={() => setCreateModalVisible(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white dark:bg-zinc-900 rounded-t-3xl p-6 h-[80%]">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-2xl font-bold text-gray-800 dark:text-white">Nuevo Plan</Text>
                            <TouchableOpacity onPress={() => setCreateModalVisible(false)}>
                                <Text className="text-gray-500 font-bold text-lg">✕</Text>
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false}>
                            <View className="space-y-6">
                                {/* Title */}
                                <View>
                                    <Text className="text-sm font-bold text-gray-500 mb-2 uppercase">Título</Text>
                                    <TextInput
                                        className="bg-gray-50 dark:bg-zinc-800 p-4 rounded-xl text-gray-800 dark:text-white border border-gray-100 dark:border-zinc-700 font-bold text-lg"
                                        placeholder="¿Qué vamos a hacer?"
                                        placeholderTextColor="#9CA3AF"
                                        value={newPlanTitle}
                                        onChangeText={setNewPlanTitle}
                                    />
                                </View>

                                {/* Description */}
                                <View>
                                    <Text className="text-sm font-bold text-gray-500 mb-2 uppercase">Descripción</Text>
                                    <TextInput
                                        className="bg-gray-50 dark:bg-zinc-800 p-4 rounded-xl text-gray-800 dark:text-white border border-gray-100 dark:border-zinc-700 min-h-[100]"
                                        placeholder="Detalles del plan, requisitos, etc."
                                        placeholderTextColor="#9CA3AF"
                                        multiline
                                        textAlignVertical="top"
                                        value={newPlanDesc}
                                        onChangeText={setNewPlanDesc}
                                    />
                                </View>

                                {/* Location */}
                                <View>
                                    <Text className="text-sm font-bold text-gray-500 mb-2 uppercase">Ubicación</Text>
                                    <TextInput
                                        className="bg-gray-50 dark:bg-zinc-800 p-4 rounded-xl text-gray-800 dark:text-white border border-gray-100 dark:border-zinc-700"
                                        placeholder="¿Dónde es la cita?"
                                        placeholderTextColor="#9CA3AF"
                                        value={newPlanLocation}
                                        onChangeText={setNewPlanLocation}
                                    />
                                </View>

                                {/* Date & Time Split */}
                                <View>
                                    <Text className="text-sm font-bold text-gray-500 mb-2 uppercase">Fecha y Hora</Text>
                                    <View className="flex-row gap-4">
                                        <TouchableOpacity
                                            onPress={() => {
                                                setMode('date');
                                                setShowPicker(true);
                                            }}
                                            className="flex-1 bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800 flex-row items-center justify-center"
                                        >
                                            <View className="mr-2"><Icons.Clock /></View>
                                            <Text className="text-indigo-600 dark:text-indigo-400 font-bold">
                                                {newPlanDate.toLocaleDateString()}
                                            </Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            onPress={() => {
                                                setMode('time');
                                                setShowPicker(true);
                                            }}
                                            className="flex-1 bg-indigo-50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800 flex-row items-center justify-center"
                                        >
                                            <View className="mr-2"><Icons.Clock /></View>
                                            <Text className="text-indigo-600 dark:text-indigo-400 font-bold">
                                                {newPlanDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* Category Grid */}
                                <View>
                                    <Text className="text-sm font-bold text-gray-500 mb-3 uppercase">Categoría</Text>
                                    <View className="flex-row flex-wrap gap-2">
                                        {HOBBIES.filter(h => h !== 'Otro').map((cat) => (
                                            <TouchableOpacity
                                                key={cat}
                                                onPress={() => setNewPlanCategory(cat)}
                                                className={`w-[31%] aspect-[1.3] justify-center items-center rounded-xl border-2 ${newPlanCategory === cat
                                                    ? 'bg-indigo-600 border-indigo-600 shadow-md transform scale-105'
                                                    : 'bg-white dark:bg-zinc-800 border-gray-100 dark:border-zinc-700'
                                                    }`}
                                            >
                                                <Text className={`font-bold text-center text-xs ${newPlanCategory === cat ? 'text-white' : 'text-gray-600 dark:text-gray-300'
                                                    }`}>
                                                    {cat}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                        <TouchableOpacity
                                            onPress={() => setNewPlanCategory('Otro')}
                                            className={`w-[31%] aspect-[1.3] justify-center items-center rounded-xl border-2 ${newPlanCategory === 'Otro'
                                                ? 'bg-indigo-600 border-indigo-600 shadow-md transform scale-105'
                                                : 'bg-white dark:bg-zinc-800 border-gray-100 dark:border-zinc-700'
                                                }`}
                                        >
                                            <Text className={`font-bold text-center text-xs ${newPlanCategory === 'Otro' ? 'text-white' : 'text-gray-600 dark:text-gray-300'
                                                }`}>
                                                Otro
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                {/* Max Participants */}
                                <View>
                                    <Text className="text-sm font-bold text-gray-500 mb-2 uppercase">Máx. Personas</Text>
                                    <TextInput
                                        className="bg-gray-50 dark:bg-zinc-800 p-4 rounded-xl text-gray-800 dark:text-white border border-gray-100 dark:border-zinc-700"
                                        placeholder="Sin límite"
                                        placeholderTextColor="#9CA3AF"
                                        keyboardType="numeric"
                                        value={newPlanMaxParticipants}
                                        onChangeText={setNewPlanMaxParticipants}
                                    />
                                    <Text className="text-xs text-gray-400 mt-1 ml-1">Dejar vacío para ilimitado</Text>
                                </View>

                                <TouchableOpacity
                                    onPress={handleCreatePlan}
                                    className="bg-indigo-600 py-4 rounded-2xl shadow-lg shadow-indigo-300 mt-4 mb-8"
                                >
                                    <Text className="text-white text-center font-bold text-lg">Publicar Plan 🚀</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>

                        {showPicker && (
                            <DateTimePicker
                                value={newPlanDate}
                                mode={mode}
                                is24Hour={true}
                                display="default"
                                onChange={onDateChange}
                            />
                        )}
                    </View>
                </View>
            </Modal>

            {/* Plan Detail Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={!!selectedAdventure}
                onRequestClose={closeModal}
            >
                <TouchableOpacity
                    className="flex-1 bg-black/50 justify-end"
                    activeOpacity={1}
                    onPress={closeModal}
                >
                    <TouchableWithoutFeedback>
                        <Animated.View
                            className="bg-white dark:bg-slate-900 rounded-t-3xl h-[85%] p-6 shadow-2xl"
                            style={{ transform: [{ translateY: slideAnim }] }}
                        >
                            <View className="items-center mb-4 py-2" {...panResponder.panHandlers}>
                                <View className="w-16 h-1.5 bg-gray-300 rounded-full" />
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false}>
                                {selectedAdventure && (
                                    <>
                                        <View className="flex-row justify-between items-start mb-4">
                                            <View className="bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                                                <Text className="text-xs font-bold uppercase text-indigo-600">
                                                    {selectedAdventure.category || 'Ocio'}
                                                </Text>
                                            </View>
                                        </View>

                                        <Text className="text-3xl font-black text-gray-800 dark:text-white mb-6 leading-tight">
                                            {selectedAdventure.title}
                                        </Text>

                                        <View className="space-y-6">
                                            {/* Creator Info */}
                                            <TouchableOpacity
                                                onPress={() => handleViewProfile(selectedAdventure.createdBy)}
                                                className="flex-row items-center bg-gray-50 dark:bg-slate-800 p-4 rounded-xl border border-gray-100 dark:border-slate-700 active:bg-gray-100"
                                            >
                                                <View className="w-12 h-12 bg-gray-200 dark:bg-slate-600 rounded-full items-center justify-center mr-4">
                                                    <Text className="text-xl">👤</Text>
                                                </View>
                                                <View>
                                                    <Text className="text-xs text-gray-500 dark:text-gray-400 uppercase font-bold">Organizado por</Text>
                                                    <Text className="text-base font-bold text-gray-800 dark:text-white">{selectedAdventure.creatorName || 'Anónimo'}</Text>
                                                    <Text className="text-xs text-indigo-500 font-bold mt-1">Ver Perfil</Text>
                                                </View>
                                            </TouchableOpacity>

                                            {/* Time & Location */}
                                            <View className="flex-row space-x-4">
                                                <View className="flex-1 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl border border-blue-100 dark:border-blue-900/50">
                                                    <Icons.Calendar />
                                                    <Text className="text-xs text-blue-500 dark:text-blue-400 font-bold mt-2 uppercase">Cuándo</Text>
                                                    <Text className="text-gray-800 dark:text-white font-bold">
                                                        {selectedAdventure.date ? new Date(selectedAdventure.date).toLocaleDateString() : 'Fecha Pendiente'}
                                                    </Text>
                                                    <Text className="text-gray-800 dark:text-white font-bold">
                                                        {selectedAdventure.date ? new Date(selectedAdventure.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                                                    </Text>
                                                </View>
                                            </View>

                                            {/* Description */}
                                            <View>
                                                <Text className="text-lg font-bold text-gray-800 dark:text-white mb-2">¿De qué va el plan?</Text>
                                                <Text className="text-gray-600 dark:text-gray-300 text-base leading-relaxed">
                                                    {selectedAdventure.description}
                                                </Text>
                                            </View>

                                            {/* Participants */}
                                            <View>
                                                <View className="flex-row justify-between items-center mb-3">
                                                    <Text className="text-lg font-bold text-gray-800 dark:text-white">Apuntados</Text>
                                                    <View className="bg-gray-100 dark:bg-slate-800 px-2 py-1 rounded-full">
                                                        <Text className="text-xs font-bold text-gray-600 dark:text-gray-400">
                                                            {selectedAdventure.participants?.length || 0}
                                                            {selectedAdventure.maxParticipants ? ` / ${selectedAdventure.maxParticipants}` : ''}
                                                        </Text>
                                                    </View>
                                                </View>
                                                {selectedAdventure.participants && selectedAdventure.participants.length > 0 ? (
                                                    <View className="flex-row flex-wrap gap-2">
                                                        {selectedAdventure.participants.map((pid, idx) => (
                                                            <View key={pid + idx} className="bg-gray-100 px-3 py-1.5 rounded-full border border-gray-200">
                                                                <Text className="text-xs font-bold text-gray-600">
                                                                    {pid === user?.uid ? 'Tú' : 'Usuario'}
                                                                </Text>
                                                            </View>
                                                        ))}
                                                    </View>
                                                ) : (
                                                    <Text className="text-gray-400 italic">Sé el primero en apuntarte.</Text>
                                                )}
                                            </View>

                                            {/* Join Action */}
                                            <TouchableOpacity
                                                onPress={() => {
                                                    handleToggleJoin(selectedAdventure);
                                                    closeModal();
                                                }}
                                                className={`w-full py-4 rounded-xl shadow-lg mt-4 ${selectedAdventure.participants?.includes(user?.uid) ? 'bg-red-500' : 'bg-indigo-600'}`}
                                            >
                                                <Text className="text-white text-center font-bold text-lg">
                                                    {selectedAdventure.participants?.includes(user?.uid) ? 'Desapuntarme' : '¡Me Apunto!'}
                                                </Text>
                                            </TouchableOpacity>
                                            <View className="h-10" />
                                        </View>
                                    </>
                                )}
                            </ScrollView>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </TouchableOpacity>
            </Modal >

            {/* Public Profile Modal */}
            < Modal
                animationType="slide"
                transparent={true}
                visible={!!selectedUserProfile}
                onRequestClose={closeProfileModal}
            >
                <TouchableOpacity
                    className="flex-1 bg-black/50 justify-end"
                    activeOpacity={1}
                    onPress={closeProfileModal}
                >
                    <TouchableWithoutFeedback>
                        <Animated.View
                            className="bg-white dark:bg-slate-900 rounded-t-3xl h-[75%] p-6 shadow-2xl"
                            style={{ transform: [{ translateY: profileSlideAnim }] }}
                        >
                            <View className="items-center mb-4 py-2" {...profilePanResponder.panHandlers}>
                                <View className="w-16 h-1.5 bg-gray-300 rounded-full" />
                            </View>

                            <ScrollView showsVerticalScrollIndicator={false}>
                                {selectedUserProfile && (
                                    <View className="items-center">
                                        <View className="w-32 h-32 rounded-full bg-gray-200 overflow-hidden mb-4 border-4 border-indigo-100">
                                            {selectedUserProfile.photoURL ? (
                                                <Image source={{ uri: selectedUserProfile.photoURL }} className="w-full h-full" />
                                            ) : (
                                                <Text className="text-6xl text-center mt-6">👤</Text>
                                            )}
                                        </View>
                                        <Text className="text-2xl font-black text-gray-800 dark:text-white mb-1">
                                            {selectedUserProfile.username || 'Usuario'}
                                        </Text>
                                        <Text className="text-sm text-gray-500 dark:text-gray-400 font-bold mb-6">
                                            {selectedUserProfile.age ? `${selectedUserProfile.age} años` : ''} • {selectedUserProfile.sex || 'N/A'}
                                        </Text>

                                        <View className="bg-gray-50 dark:bg-slate-800 p-4 rounded-xl w-full mb-6 border border-gray-100 dark:border-slate-700">
                                            <Text className="text-gray-600 dark:text-gray-200 text-center italic leading-relaxed">
                                                "{selectedUserProfile.bio || 'Sin descripción'}"
                                            </Text>
                                        </View>

                                        <View className="w-full">
                                            <Text className="text-left font-bold text-gray-800 dark:text-white mb-3 text-lg">Intereses</Text>
                                            <View className="flex-row flex-wrap gap-2">
                                                {selectedUserProfile.hobbies && selectedUserProfile.hobbies.length > 0 ? (
                                                    selectedUserProfile.hobbies.map((h, i) => (
                                                        <View key={i} className="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1.5 rounded-full border border-indigo-100 dark:border-indigo-800">
                                                            <Text className="text-indigo-700 dark:text-indigo-300 text-xs font-bold">{h}</Text>
                                                        </View>
                                                    ))
                                                ) : (
                                                    <Text className="text-gray-400 italic">No ha añadido intereses.</Text>
                                                )}
                                            </View>
                                        </View>

                                        <TouchableOpacity
                                            onPress={closeProfileModal}
                                            className="mt-10 bg-gray-200 dark:bg-slate-800 py-3 px-8 rounded-full"
                                        >
                                            <Text className="text-gray-600 dark:text-gray-300 font-bold">Cerrar Perfil</Text>
                                        </TouchableOpacity>
                                        <View className="h-20" />
                                    </View>
                                )}
                            </ScrollView>
                        </Animated.View>
                    </TouchableWithoutFeedback>
                </TouchableOpacity>
            </Modal >
        </View >


    );

    const renderChat = () => (
        <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1 bg-white dark:bg-black"
            keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
        >
            {/* Chat Header */}
            <View className="p-4 border-b border-gray-100 dark:border-zinc-800 flex-row items-center bg-white dark:bg-zinc-900 z-10 shadow-sm">
                <TouchableOpacity onPress={() => setSelectedChatPlan(null)} className="mr-3 p-1">
                    <Text className="text-2xl text-indigo-600">‹</Text>
                </TouchableOpacity>
                <View>
                    <Text className="font-bold text-lg text-gray-800 dark:text-white">{selectedChatPlan?.title}</Text>
                    <Text className="text-xs text-green-500">● En línea</Text>
                </View>
            </View>

            {/* Messages List */}
            <ScrollView
                className="flex-1 p-4"
                ref={scrollViewRef}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {chatMessages.map((msg) => {
                    const isMe = msg.senderId === user?.uid;
                    return (
                        <View key={msg.id} className={`mb-3 flex-row ${isMe ? 'justify-end' : 'justify-start'}`}>
                            {!isMe && (
                                <View className="w-8 h-8 bg-indigo-100 rounded-full items-center justify-center mr-2 self-end mb-1">
                                    <Text className="text-xs font-bold text-indigo-600">{msg.senderName?.[0]?.toUpperCase()}</Text>
                                </View>
                            )}
                            <View className={`rounded-2xl px-4 py-2 max-w-[80%] ${isMe ? 'bg-indigo-600 rounded-br-none' : 'bg-gray-100 dark:bg-zinc-800 rounded-bl-none'}`}>
                                {!isMe && <Text className="text-xs text-gray-500 dark:text-gray-400 mb-1">{msg.senderName}</Text>}
                                <Text className={`text-base ${isMe ? 'text-white' : 'text-gray-800 dark:text-white'}`}>{msg.text}</Text>
                            </View>
                        </View>
                    );
                })}
                <View className="h-4" />
            </ScrollView>

            {/* Input Area */}
            <View className="p-4 bg-white dark:bg-black border-t border-gray-100 dark:border-zinc-800 flex-row items-center cursor-pointer">
                <TextInput
                    className="flex-1 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-full px-4 py-3 mr-2 text-gray-800 dark:text-white"
                    placeholder="Escribe un mensaje..."
                    placeholderTextColor="#9CA3AF"
                    value={chatInput}
                    onChangeText={setChatInput}
                />
                <TouchableOpacity
                    onPress={handleSendMessage}
                    className="bg-indigo-600 w-12 h-12 rounded-full items-center justify-center shadow-lg shadow-indigo-200"
                >
                    <Text className="text-white font-bold text-xl">↑</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );

    const renderMyPlans = () => {
        const myCreatedPlans = plans.filter(p => p.createdBy === user?.uid);
        const myJoinedPlans = plans.filter(p => p.participants?.includes(user?.uid) && p.createdBy !== user?.uid);

        return (
            <View className="flex-1 bg-white dark:bg-black">
                <Text className="text-2xl font-bold text-gray-800 dark:text-white mt-4 ml-4 mb-2">Mis Planes</Text>

                {/* Tabs Header */}
                <View className="flex-row border-b border-gray-200 dark:border-zinc-800">
                    <TouchableOpacity
                        className={`flex-1 py-4 items-center ${myPlansTab === 'created' ? 'border-b-2 border-indigo-600' : ''}`}
                        onPress={() => {
                            setMyPlansTab('created');
                            myPlansScrollRef.current?.scrollTo({ x: 0, animated: true });
                        }}
                    >
                        <Text className={`font-bold ${myPlansTab === 'created' ? 'text-indigo-600' : 'text-gray-500 dark:text-gray-400'}`}>Creados por Mí</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        className={`flex-1 py-4 items-center ${myPlansTab === 'joined' ? 'border-b-2 border-indigo-600' : ''}`}
                        onPress={() => {
                            setMyPlansTab('joined');
                            myPlansScrollRef.current?.scrollTo({ x: Dimensions.get('window').width, animated: true });
                        }}
                    >
                        <Text className={`font-bold ${myPlansTab === 'joined' ? 'text-indigo-600' : 'text-gray-500 dark:text-gray-400'}`}>Me he Unido</Text>
                    </TouchableOpacity>
                </View>

                {/* Swipable Content */}
                <ScrollView
                    ref={myPlansScrollRef}
                    horizontal
                    pagingEnabled
                    showsHorizontalScrollIndicator={false}
                    onMomentumScrollEnd={(e) => {
                        const offsetX = e.nativeEvent.contentOffset.x;
                        const page = Math.round(offsetX / Dimensions.get('window').width);
                        setMyPlansTab(page === 0 ? 'created' : 'joined');
                    }}
                >
                    {/* Created Plans Page */}
                    <View style={{ width: Dimensions.get('window').width }}>
                        <ScrollView className="flex-1 p-4">
                            {myCreatedPlans.length === 0 ? (
                                <View className="items-center py-10">
                                    <Icons.MyPlans />
                                    <Text className="text-gray-500 dark:text-gray-400 mt-4 text-center">No has creado ningún plan.</Text>
                                    <TouchableOpacity onPress={() => { setCurrentTab('discover'); setCreateModalVisible(true); }} className="mt-4">
                                        <Text className="text-indigo-600 font-bold">¡Crea uno ahora!</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                myCreatedPlans.map(plan => (
                                    <View key={plan.id} className="bg-white dark:bg-zinc-900 rounded-2xl mb-4 shadow-sm border border-gray-100 dark:border-zinc-800 p-4">
                                        <View className="flex-row justify-between items-start mb-2">
                                            <Text className="text-lg font-bold text-gray-800 dark:text-white flex-1">{plan.title}</Text>
                                            <View className="bg-indigo-100 dark:bg-indigo-900 px-2 py-1 rounded text-xs">
                                                <Text className="text-indigo-600 dark:text-indigo-400 font-bold text-xs">{plan.participants.length} persona(s)</Text>
                                            </View>
                                        </View>
                                        <Text className="text-gray-500 text-sm mb-4">{new Date(plan.date).toLocaleString()}</Text>

                                        <TouchableOpacity
                                            onPress={() => {
                                                Alert.alert(
                                                    "Cancelar Plan",
                                                    "¿Qué deseas hacer con este plan?",
                                                    [
                                                        { text: "Volver", style: "cancel" },
                                                        {
                                                            text: plan.participants.length > 1 ? "Salir y Delegar" : "Eliminar Definitivamente",
                                                            style: "destructive",
                                                            onPress: () => handleCancelPlan(plan)
                                                        }
                                                    ]
                                                );
                                            }}
                                            className="bg-red-50 dark:bg-red-900/20 py-2 rounded-lg border border-red-100 dark:border-red-900/50 items-center flex-row justify-center"
                                        >
                                            <Icons.Trash />
                                            <Text className="text-red-600 dark:text-red-400 font-bold ml-2">
                                                {plan.participants.length > 1 ? "Abandonar Plan" : "Cancelar Plan"}
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                ))
                            )}
                            <View className="h-20" />
                        </ScrollView>
                    </View>

                    {/* Joined Plans Page */}
                    <View style={{ width: Dimensions.get('window').width }}>
                        <ScrollView className="flex-1 p-4">
                            {myJoinedPlans.length === 0 ? (
                                <View className="items-center py-10">
                                    <Icons.Messages />
                                    <Text className="text-gray-500 dark:text-gray-400 mt-4 text-center">No te has unido a ningún plan aún.</Text>
                                    <Text className="text-gray-400 text-sm text-center">Explora para unirte a actividades.</Text>
                                    <TouchableOpacity onPress={() => setCurrentTab('discover')} className="mt-4">
                                        <Text className="text-indigo-600 font-bold">Ir a Explorar</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                myJoinedPlans.map(plan => (
                                    <View key={plan.id} className="bg-white dark:bg-zinc-900 rounded-2xl mb-4 shadow-sm border border-gray-100 dark:border-zinc-800 p-4">
                                        <View className="flex-row justify-between items-start mb-2">
                                            <Text className="text-lg font-bold text-gray-800 dark:text-white flex-1">{plan.title}</Text>
                                            <View className="bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded text-xs">
                                                <Text className="text-green-600 dark:text-green-400 font-bold text-xs text-center">
                                                    Apuntado{'\n'}({plan.participants.length} total)
                                                </Text>
                                            </View>
                                        </View>
                                        <Text className="text-gray-500 text-sm mb-4">{new Date(plan.date).toLocaleString()}</Text>

                                        <TouchableOpacity
                                            onPress={() => {
                                                Alert.alert(
                                                    "Salir del Plan",
                                                    "¿Seguro que quieres dejar este plan?",
                                                    [
                                                        { text: "No", style: "cancel" },
                                                        {
                                                            text: "Sí, salir",
                                                            style: "destructive",
                                                            onPress: () => handleCancelPlan(plan)
                                                        }
                                                    ]
                                                );
                                            }}
                                            className="bg-red-50 dark:bg-red-900/20 py-2 rounded-lg border border-red-100 dark:border-red-900/50 items-center flex-row justify-center"
                                        >
                                            <Icons.Trash />
                                            <Text className="text-red-600 dark:text-red-400 font-bold ml-2">Salir de este plan</Text>
                                        </TouchableOpacity>
                                    </View>
                                ))
                            )}
                            <View className="h-20" />
                        </ScrollView>
                    </View>
                </ScrollView>
            </View>
        );
    };

    const renderMessages = () => {
        if (selectedChatPlan) return renderChat();

        const myPlans = plans.filter(p => p.participants?.includes(user?.uid));

        return (
            <ScrollView className="flex-1 bg-white dark:bg-black p-4">
                <Text className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Mis Grupos</Text>
                {myPlans.length === 0 ? (
                    <View className="items-center py-10">
                        <Icons.Messages />
                        <Text className="text-gray-500 mt-4 text-center">No estás en ningún grupo aún.</Text>
                        <Text className="text-gray-400 text-sm text-center">Apúntate a un plan para chatear.</Text>
                    </View>
                ) : (
                    myPlans.map(plan => (
                        <TouchableOpacity
                            key={plan.id}
                            onPress={() => setSelectedChatPlan(plan)}
                            className="flex-row items-center bg-gray-50 dark:bg-zinc-900 p-4 rounded-xl mb-3 border border-gray-100 dark:border-zinc-800 active:bg-gray-100"
                        >
                            <View className="w-12 h-12 bg-indigo-100 rounded-full items-center justify-center mr-4">
                                <Text className="text-xl">💬</Text>
                            </View>
                            <View className="flex-1">
                                <Text className="font-bold text-gray-800 dark:text-white text-base">{plan.title}</Text>
                                <Text className="text-gray-500 text-sm">Grupo de chat de la actividad</Text>
                            </View>
                            <View className="bg-green-500 w-3 h-3 rounded-full" />
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        );
    };

    const { colorScheme, setColorScheme } = useColorScheme();

    const toggleColorScheme = () => {
        const next = colorScheme === 'light' ? 'dark' : 'light';
        setColorScheme(next);
        NativeWindStyleSheet.setColorScheme(next);
    };

    const renderSettings = () => (
        <ScrollView className="flex-1 bg-white dark:bg-black">
            <View className="p-6 space-y-6">

                {/* Account Section */}
                <View className="bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-zinc-800">
                    <Text className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase mb-4">Mi Cuenta</Text>

                    <View className="flex-row items-center mb-6">
                        <View className="w-16 h-16 bg-indigo-100 rounded-full items-center justify-center mr-4">
                            {user?.photoURL ? (
                                <Image source={{ uri: user.photoURL }} className="w-full h-full rounded-full" />
                            ) : (
                                <Text className="text-2xl">👤</Text>
                            )}
                        </View>
                        <View>
                            <Text className="text-xl font-bold text-gray-800 dark:text-white">{user?.username || 'Invitado'}</Text>
                            <Text className="text-gray-500 dark:text-gray-400">{user?.email || 'Sin correo'}</Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        onPress={() => setCurrentTab('profile')}
                        className="bg-gray-50 dark:bg-slate-700 p-3 rounded-xl flex-row justify-between items-center"
                    >
                        <Text className="text-gray-700 dark:text-gray-200 font-medium">Editar Perfil</Text>
                        <Icons.ChevronDown />
                    </TouchableOpacity>
                </View>

                {/* Preferences Section */}
                <View className="bg-white dark:bg-zinc-900 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-zinc-800">
                    <Text className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase mb-4">Preferencias</Text>

                    <View className="flex-row justify-between items-center mb-4 border-b border-gray-50 dark:border-slate-700 pb-4">
                        <View className="flex-row items-center">
                            <Text className="text-2xl mr-3">🌙</Text>
                            <Text className="text-base font-bold text-gray-800 dark:text-white">Modo Oscuro</Text>
                        </View>
                        <Switch
                            trackColor={{ false: "#E5E7EB", true: "#4F46E5" }}
                            thumbColor={colorScheme === 'dark' ? "#ffffff" : "#f4f3f4"}
                            ios_backgroundColor="#E5E7EB"
                            onValueChange={toggleColorScheme}
                            value={colorScheme === 'dark'}
                        />
                    </View>

                    <TouchableOpacity
                        onPress={() => Alert.alert('Privacidad', 'Aquí se mostrarían las políticas de privacidad y términos de servicio.')}
                        className="flex-row items-center py-2"
                    >
                        <Text className="text-2xl mr-3">🔒</Text>
                        <Text className="text-base font-bold text-gray-800 dark:text-white">Política y Privacidad</Text>
                    </TouchableOpacity>
                </View>

                {/* Logout Button */}
                <TouchableOpacity
                    onPress={() => {
                        Alert.alert(
                            "Cerrar Sesión",
                            "¿Estás seguro que quieres salir?",
                            [
                                { text: "Cancelar", style: "cancel" },
                                { text: "Salir", style: "destructive", onPress: handleLogout }
                            ]
                        );
                    }}
                    className="bg-rose-50 dark:bg-rose-900/20 p-4 rounded-2xl border border-rose-100 dark:border-rose-800 flex-row justify-center items-center mt-4"
                >
                    <Icons.Logout />
                    <Text className="text-rose-600 dark:text-rose-400 font-bold ml-2">Cerrar Sesión</Text>
                </TouchableOpacity>

                <View className="items-center mt-6">
                    <Text className="text-xs text-gray-400">Yavoy v1.0.0</Text>
                </View>
            </View>
        </ScrollView>
    );

    // --- PANTALLAS PRINCIPALES ---

    if (initializing) {
        return (
            <StyledSafeAreaView className="flex-1 bg-white dark:bg-black justify-center items-center">
                <Image
                    source={require('./assets/logo.jpg')}
                    style={{ width: 120, height: 120, borderRadius: 24 }}
                />
            </StyledSafeAreaView>
        );
    }

    if (authMode === 'login' || authMode === 'register') {
        return (
            <StyledSafeAreaView className="flex-1 bg-white dark:bg-black justify-center p-6">
                <StatusBar barStyle="dark-content" />
                <View className="items-center mb-10">
                    <Image
                        source={require('./assets/logo.jpg')}
                        style={{ width: 100, height: 100, borderRadius: 20 }}
                        className="mb-4"
                    />
                    <Text className="text-4xl font-black tracking-tighter text-gray-800 dark:text-white">Yavoy</Text>
                    <Text className="text-gray-500 mt-2">¿Te apuntas o qué?</Text>
                </View>

                <View className="space-y-4">
                    {error && <Text className="text-red-500 text-center mb-2">{error}</Text>}

                    <TextInput
                        placeholder="Correo electrónico"
                        placeholderTextColor="#9CA3AF"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-gray-800 dark:text-white"
                    />
                    <TextInput
                        placeholder="Contraseña"
                        placeholderTextColor="#9CA3AF"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl px-4 py-3.5 text-gray-800 dark:text-white"
                    />

                    {authMode === 'register' && (
                        <View className="space-y-4">
                            <TextInput
                                placeholder="Nombre de Usuario"
                                value={username}
                                onChangeText={setUsername}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5"
                            />
                            <TextInput
                                placeholder="Edad"
                                value={age}
                                onChangeText={setAge}
                                keyboardType="numeric"
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5"
                            />
                            <View className="flex-row justify-between space-x-2">
                                {['Hombre', 'Mujer', 'Otro'].map(option => (
                                    <TouchableOpacity
                                        key={option}
                                        onPress={() => setSex(option)}
                                        className={`flex-1 py-3 rounded-xl border ${sex === option ? 'bg-indigo-100 border-indigo-500' : 'bg-gray-50 border-gray-200'}`}
                                    >
                                        <Text className={`text-center font-bold ${sex === option ? 'text-indigo-600' : 'text-gray-500'}`}>{option}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    <TouchableOpacity
                        onPress={authMode === 'login' ? handleLogin : handleRegister}
                        disabled={loading}
                        className="w-full bg-indigo-600 py-4 rounded-xl shadow-lg shadow-indigo-200 mt-4"
                    >
                        {loading ? <ActivityIndicator color="white" /> : (
                            <Text className="text-white text-center font-bold text-lg">
                                {authMode === 'login' ? 'Entrar' : 'Crear Cuenta'}
                            </Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => {
                        setAuthMode(authMode === 'login' ? 'register' : 'login');
                        setError(null);
                    }}>
                        <Text className="text-center text-gray-500 mt-4">
                            {authMode === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </StyledSafeAreaView>
        );
    }

    const { prev, next } = getTabNeighbors(currentTab);

    const renderTabContent = (tab) => {
        switch (tab) {
            case 'discover': return renderDiscover();
            case 'messages': return renderMessages();
            case 'myplans': return renderMyPlans();
            case 'profile': return renderProfile();
            case 'settings': return renderSettings();
            default: return null;
        }
    };

    return (
        <StyledSafeAreaView className="flex-1 bg-white pt-8">
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View className="bg-white dark:bg-black border-b border-gray-200 dark:border-zinc-800 px-4 py-3 shadow-sm z-50">
                <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center space-x-2">
                        <Image
                            source={require('./assets/logo.jpg')}
                            style={{ width: 32, height: 32, borderRadius: 8 }}
                        />
                        <Text className="text-2xl font-black tracking-tighter text-gray-800 dark:text-white ml-2">Yavoy</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} className="bg-gray-100 dark:bg-slate-800 p-2 rounded-full">
                        <Icons.Logout />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content Area */}
            <View className="flex-1" onLayout={(e) => setContainerWidth(e.nativeEvent.layout.width)}>
                <Animated.View
                    className="flex-1 bg-white dark:bg-black"
                    {...swipePanResponder.panHandlers}
                    style={{
                        flexDirection: 'row',
                        width: containerWidth * 3,
                        transform: [{
                            translateX: Animated.add(panX, -containerWidth)
                        }]
                    }}
                >
                    {/* Previous Tab */}
                    <View style={{ width: containerWidth, height: '100%' }}>
                        {renderTabContent(prev)}
                    </View>

                    {/* Current Tab */}
                    <View style={{ width: containerWidth, height: '100%' }}>
                        {renderTabContent(currentTab)}
                    </View>

                    {/* Next Tab */}
                    <View style={{ width: containerWidth, height: '100%' }}>
                        {renderTabContent(next)}
                    </View>
                </Animated.View>
            </View>

            {/* Bottom Navigation Bar */}
            {!isKeyboardVisible && (
                <View className="bg-white dark:bg-black border-t border-gray-200 dark:border-zinc-800 flex-row justify-between items-center pb-6 pt-2 h-[10%] px-4">

                    <TouchableOpacity onPress={() => setCurrentTab('discover')} className="items-center">
                        <Icons.Discover active={currentTab === 'discover'} />
                        <Text className={`text-[10px] mt-1 ${currentTab === 'discover' ? 'text-indigo-600 font-bold' : 'text-gray-400 dark:text-gray-500'}`}>Descubre</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setCurrentTab('messages')} className="items-center">
                        <Icons.Messages active={currentTab === 'messages'} />
                        <Text className={`text-[10px] mt-1 ${currentTab === 'messages' ? 'text-indigo-600 font-bold' : 'text-gray-400 dark:text-gray-500'}`}>Mensajes</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setCurrentTab('myplans')} className="items-center">
                        <Icons.MyPlans active={currentTab === 'myplans'} />
                        <Text className={`text-[10px] mt-1 ${currentTab === 'myplans' ? 'text-indigo-600 font-bold' : 'text-gray-400 dark:text-gray-500'}`}>Mis Planes</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setCurrentTab('profile')} className="items-center">
                        <Icons.Profile active={currentTab === 'profile'} />
                        <Text className={`text-[10px] mt-1 ${currentTab === 'profile' ? 'text-indigo-600 font-bold' : 'text-gray-400 dark:text-gray-500'}`}>Perfil</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => setCurrentTab('settings')} className="items-center">
                        <Icons.Settings active={currentTab === 'settings'} />
                        <Text className={`text-[10px] mt-1 ${currentTab === 'settings' ? 'text-indigo-600 font-bold' : 'text-gray-400 dark:text-gray-500'}`}>Ajustes</Text>
                    </TouchableOpacity>

                </View>
            )}
        </StyledSafeAreaView>
    );
};


export default App;