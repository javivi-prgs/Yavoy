import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, ScrollView, StatusBar, ActivityIndicator, Alert, Image, Modal, Platform, Animated, Dimensions, PanResponder } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Svg, Path, Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { styled } from 'nativewind';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';

// Iconos (SVG)
const Icons = {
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
    )
};

const HOBBIES = ["Deporte", "Música", "Viajar", "Cine", "Lectura", "Cocina", "Videojuegos", "Fotografía", "Arte", "Otro"];

const App = () => {
    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [age, setAge] = useState('');
    const [sex, setSex] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [currentTab, setCurrentTab] = useState('discover');
    const [currentProfilePage, setCurrentProfilePage] = useState(0);

    // Profile State
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [description, setDescription] = useState('');
    const [hobby, setHobby] = useState('');
    const [customHobby, setCustomHobby] = useState('');
    const [profileImage, setProfileImage] = useState(null);
    const [savedHobbies, setSavedHobbies] = useState([]);
    const [isHobbyPickerOpen, setIsHobbyPickerOpen] = useState(false);

    // Adventure State
    const [adventures, setAdventures] = useState([
        {
            id: '1',
            title: 'Padel el Domingo',
            details: 'Partido amistoso nivel medio. Nos falta uno!',
            location: 'Padel Madrid Center',
            when: 'Domingo 10:00',
            category: 'Deporte',
            creatorId: 'JuanPadel',
            timestamp: new Date(),
            participants: ['user1', 'user2', 'user3'],
            maxParticipants: 4
        },
        {
            id: '2',
            title: 'Cine y Cena',
            details: 'Vamos a ver la nueva de Marvel y luego hamburguesas.',
            location: 'Cines Callao',
            when: 'Sábado 20:00',
            category: 'Cine',
            creatorId: 'MariaCine',
            timestamp: new Date(),
            participants: ['user4', 'user5'],
            maxParticipants: 6
        },
        {
            id: '3',
            title: 'Ruta de Senderismo',
            details: 'Ruta sencilla por la sierra. Traed agua y bocata.',
            location: 'Cercedilla',
            when: 'Domingo 09:00',
            category: 'Deporte',
            creatorId: 'SenderismoMadrid',
            timestamp: new Date(),
            participants: ['user6', 'user7', 'user8', 'user9'],
            maxParticipants: 10
        }
    ]);
    const [newAdventure, setNewAdventure] = useState({ title: '', details: '', location: '', when: '', category: 'Ocio', maxParticipants: '' });
    const [isCategoryPickerOpen, setIsCategoryPickerOpen] = useState(false);
    const [isMapOpen, setIsMapOpen] = useState(false);
    const [mapRegion, setMapRegion] = useState({ latitude: 40.416775, longitude: -3.703790, latitudeDelta: 0.0922, longitudeDelta: 0.0421 });
    const [tempLocation, setTempLocation] = useState(null);
    const [date, setDate] = useState(new Date());
    const [mode, setMode] = useState('date');
    const [showPicker, setShowPicker] = useState(false);
    const [selectedAdventure, setSelectedAdventure] = useState(null);
    const [selectedUserProfile, setSelectedUserProfile] = useState(null);

    // Animation State
    const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
    const successScale = useRef(new Animated.Value(0)).current;
    const successOpacity = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;
    const profileSlideAnim = useRef(new Animated.Value(Dimensions.get('window').height)).current;

    // Pan Responders
    const panResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 5,
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100) closeModal();
            },
        })
    ).current;

    const profilePanResponder = useRef(
        PanResponder.create({
            onMoveShouldSetPanResponder: (_, gestureState) => gestureState.dy > 5,
            onPanResponderRelease: (_, gestureState) => {
                if (gestureState.dy > 100) closeProfileModal();
            },
        })
    ).current;

    useEffect(() => {
        // Mock Auth State Check
        console.log("App started with Mock Auth");
    }, []);

    useEffect(() => {
        if (selectedAdventure) {
            Animated.spring(slideAnim, { toValue: 0, useNativeDriver: true }).start();
        } else {
            Animated.timing(slideAnim, { toValue: Dimensions.get('window').height, duration: 300, useNativeDriver: true }).start();
        }
    }, [selectedAdventure]);

    useEffect(() => {
        if (selectedUserProfile) {
            Animated.spring(profileSlideAnim, { toValue: 0, useNativeDriver: true }).start();
        } else {
            Animated.timing(profileSlideAnim, { toValue: Dimensions.get('window').height, duration: 300, useNativeDriver: true }).start();
        }
    }, [selectedUserProfile]);

    const handleLogin = async () => {
        setLoading(true);
        setError(null);
        // Mock Login
        setTimeout(() => {
            const mockUser = {
                uid: 'mock-user-id',
                email: email,
                displayName: 'Usuario Mock',
                photoURL: null
            };
            setUser(mockUser);
            setUsername('Usuario Mock');
            setFirstName('Usuario');
            setLastName('Yavoy');
            setLoading(false);
        }, 1000);
    };

    const handleRegister = async () => {
        setLoading(true);
        setError(null);
        // Mock Register
        setTimeout(() => {
            const mockUser = {
                uid: 'mock-user-id-' + Date.now(),
                email: email,
                displayName: username,
                photoURL: null
            };
            setUser(mockUser);
            setLoading(false);
        }, 1000);
    };

    const handleLogout = async () => {
        // Mock Logout
        setUser(null);
        setAuthMode('login');
        setEmail('');
        setPassword('');
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 1,
        });
        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    };

    const handleSaveProfile = async () => {
        setLoading(true);
        // Mock Save Profile
        setTimeout(() => {
            if (user) {
                // Update local user state if needed
                setUser({ ...user, displayName: username });
            }
            if (hobby && !savedHobbies.includes(hobby)) {
                setSavedHobbies([...savedHobbies, hobby]);
            }
            Alert.alert("Perfil Actualizado", "Tus datos se han guardado correctamente (Local).");
            setLoading(false);
        }, 500);
    };

    const openMap = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permiso denegado', 'Necesitamos acceso a tu ubicación para el mapa.');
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

    const handleConfirmLocation = () => {
        if (tempLocation) {
            setNewAdventure({ ...newAdventure, location: `${tempLocation.latitude.toFixed(4)}, ${tempLocation.longitude.toFixed(4)}` });
            setIsMapOpen(false);
        }
    };

    const onDateChange = (event, selectedDate) => {
        const currentDate = selectedDate || date;
        setShowPicker(Platform.OS === 'ios');
        setDate(currentDate);
        setNewAdventure({ ...newAdventure, when: currentDate.toLocaleString() });
    };

    const showDatepicker = () => {
        setShowPicker(true);
    };

    const handleCreate = () => {
        if (!newAdventure.title) {
            Alert.alert("Faltan datos", "Por favor escribe un título para el plan.");
            return;
        }
        setLoading(true);

        const newAdv = {
            id: Date.now().toString(),
            title: newAdventure.title,
            details: newAdventure.details,
            location: newAdventure.location,
            when: newAdventure.when,
            category: newAdventure.category,
            creatorId: user.displayName || user.email,
            timestamp: new Date(),
            participants: [user.uid],
            maxParticipants: newAdventure.maxParticipants ? parseInt(newAdventure.maxParticipants) : null
        };

        setAdventures(prev => [newAdv, ...prev]);
        setNewAdventure({ title: '', details: '', location: '', when: '', category: 'Ocio', maxParticipants: '' });
        Alert.alert("Plan Creado", "Tu plan ha sido publicado (localmente).");
        setLoading(false);
    };

    const handleToggle = (advId, participants, maxParticipants) => {
        setAdventures(prevAdventures => {
            return prevAdventures.map(adv => {
                if (adv.id === advId) {
                    const isParticipating = adv.participants.includes(user.uid);
                    let newParticipants;

                    if (isParticipating) {
                        newParticipants = adv.participants.filter(uid => uid !== user.uid);
                    } else {
                        if (maxParticipants && adv.participants.length >= maxParticipants) return adv;

                        newParticipants = [...adv.participants, user.uid];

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
                    return { ...adv, participants: newParticipants };
                }
                return adv;
            });
        });
    };

    const closeModal = () => setSelectedAdventure(null);
    const closeProfileModal = () => setSelectedUserProfile(null);
    const handleScroll = (event) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        const roundIndex = Math.round(index);
        if (currentProfilePage !== roundIndex) {
            setCurrentProfilePage(roundIndex);
        }
    };

    const renderProfile = () => (
        <View className="flex-1 bg-slate-50">
            <View className="flex-row justify-center items-center py-4 space-x-2 bg-white border-b border-gray-100 z-10">
                <View className={`h-2 rounded-full transition-all duration-300 ${currentProfilePage === 0 ? 'w-6 bg-indigo-500' : 'w-2 bg-gray-300'}`} />
                <View className={`h-2 rounded-full transition-all duration-300 ${currentProfilePage === 1 ? 'w-6 bg-indigo-500' : 'w-2 bg-gray-300'}`} />
            </View>

            <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={handleScroll} scrollEventThrottle={16} className="flex-1">
                <View className="w-screen">
                    <ScrollView className="flex-1">
                        <View className="p-6">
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
                            </View>
                            <View className="space-y-5">
                                <View>
                                    <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Nombre de usuario</Text>
                                    <TextInput value={username} onChangeText={setUsername} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-800" />
                                </View>
                                <TouchableOpacity onPress={handleSaveProfile} disabled={loading} className="w-full bg-indigo-600 py-4 rounded-xl shadow-lg shadow-indigo-200 mt-4 mb-10">
                                    {loading ? <ActivityIndicator color="white" /> : <Text className="text-white text-center font-bold text-lg">Guardar Perfil</Text>}
                                </TouchableOpacity>
                            </View>
                        </View>
                    </ScrollView>
                </View>
                <View className="w-screen bg-slate-50">
                    <ScrollView className="flex-1">
                        <View className="p-6 flex-1 justify-center">
                            <View className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                                <Text className="text-lg font-bold text-gray-800 mb-6 text-center">Así te verán los demás</Text>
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
                                    <Text className="text-2xl font-black text-gray-800 mb-1">{firstName || 'Nombre'} {lastName || ''}</Text>
                                    <Text className="text-sm text-indigo-600 font-bold mb-4">@{username || 'usuario'}</Text>
                                </View>
                            </View>
                        </View>
                    </ScrollView>
                </View>
            </ScrollView>
        </View>
    );

    const renderDiscover = () => (
        <ScrollView className="flex-1 p-4">
            <View className="flex-col md:flex-row gap-6">
                <View className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
                    <Text className="text-lg font-bold text-gray-800 mb-1">Nuevo Plan</Text>
                    <Text className="text-sm text-gray-500 mb-5">Propón algo y a ver quién se anima.</Text>
                    <View className="space-y-4">
                        <View>
                            <Text className="text-xs font-bold text-gray-500 uppercase mb-1">¿Qué vamos a hacer?</Text>
                            <TextInput value={newAdventure.title} onChangeText={text => setNewAdventure({ ...newAdventure, title: text })} placeholder="Ej: Cañas en el centro..." className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm" />
                        </View>
                        <TouchableOpacity onPress={handleCreate} disabled={loading} className="w-full bg-rose-500 py-3.5 rounded-xl shadow-lg shadow-rose-200 flex-row justify-center items-center -z-10">
                            {loading ? <ActivityIndicator color="white" /> : <><Icons.Plus /><Text className="text-white font-bold ml-2">Lanzar Plan</Text></>}
                        </TouchableOpacity>
                    </View>
                </View>
                <View className="space-y-6 pb-20 -z-20">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text className="text-2xl font-black text-gray-800">Últimos Yavoy</Text>
                        <View className="bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
                            <Text className="text-sm font-medium text-gray-500">{adventures.length} planes activos</Text>
                        </View>
                    </View>
                    {adventures.map(item => {
                        const isMe = item.creatorId === user.uid;
                        const joined = item.participants.includes(user.uid);
                        const isFull = item.maxParticipants && item.participants.length >= item.maxParticipants;
                        return (
                            <View key={item.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 flex flex-col mb-4">
                                <TouchableOpacity className="p-5 flex-grow" onPress={() => setSelectedAdventure(item)} activeOpacity={0.7}>
                                    <Text className="text-xl font-bold text-gray-800 mb-2 leading-tight">{item.title}</Text>
                                    <Text className="text-gray-600 text-sm mb-4" numberOfLines={3}>{item.details}</Text>
                                </TouchableOpacity>
                                <View className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex-row justify-between items-center">
                                    <View className="flex-row items-center">
                                        <Icons.UserGroup />
                                        <Text className="text-gray-700 text-sm font-medium ml-1">{item.participants.length}{item.maxParticipants ? ` / ${item.maxParticipants}` : ''}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => handleToggle(item.id, item.participants, item.maxParticipants)} disabled={loading || (!joined && isFull)} className={`px-5 py-2 rounded-xl ${joined ? 'bg-white border-2 border-rose-500' : isFull ? 'bg-gray-300' : 'bg-indigo-600 shadow-lg shadow-indigo-200'}`}>
                                        <Text className={`text-sm font-bold ${joined ? 'text-rose-500' : isFull ? 'text-gray-500' : 'text-white'}`}>{joined ? 'Me bajo' : isFull ? 'Completo' : 'Me apunto'}</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })}
                </View>
            </View>
        </ScrollView>
    );

    const renderPlaceholder = (title, icon) => (
        <View className="flex-1 justify-center items-center bg-slate-50">
            <Text className="text-6xl mb-4">{icon}</Text>
            <Text className="text-2xl font-bold text-gray-800">{title}</Text>
            <Text className="text-gray-500 mt-2">Próximamente...</Text>
        </View>
    );

    if (!user) {
        return (
            <SafeAreaView className="flex-1 bg-white justify-center p-6">
                <StatusBar barStyle="dark-content" />
                <View className="items-center mb-10">
                    <Image source={require('./assets/logo.png')} style={{ width: 100, height: 100, borderRadius: 20 }} className="mb-4" />
                    <Text className="text-4xl font-black tracking-tighter text-gray-800">Yavoy</Text>
                    <Text className="text-gray-500 mt-2">¿Te apuntas o qué?</Text>
                </View>
                <View className="space-y-4">
                    {error && <Text className="text-red-500 text-center mb-2">{error}</Text>}
                    <TextInput placeholder="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5" />
                    <TextInput placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5" />
                    {authMode === 'register' && (
                        <View className="space-y-4">
                            <TextInput placeholder="Nombre de Usuario" value={username} onChangeText={setUsername} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5" />
                        </View>
                    )}
                    <TouchableOpacity onPress={authMode === 'login' ? handleLogin : handleRegister} disabled={loading} className="w-full bg-indigo-600 py-4 rounded-xl shadow-lg shadow-indigo-200 mt-4">
                        {loading ? <ActivityIndicator color="white" /> : <Text className="text-white text-center font-bold text-lg">{authMode === 'login' ? 'Entrar' : 'Crear Cuenta'}</Text>}
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(null); }}>
                        <Text className="text-center text-gray-500 mt-4">{authMode === 'login' ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Inicia sesión'}</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-slate-50 pt-8">
            <StatusBar barStyle="dark-content" />
            <View className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm z-50">
                <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center space-x-2">
                        <Image source={require('./assets/logo.png')} style={{ width: 32, height: 32, borderRadius: 8 }} />
                        <Text className="text-2xl font-black tracking-tighter text-gray-800 ml-2">Yavoy</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} className="bg-gray-100 p-2 rounded-full">
                        <Icons.Logout />
                    </TouchableOpacity>
                </View>
            </View>
            <View className="flex-1">
                {currentTab === 'discover' && renderDiscover()}
                {currentTab === 'profile' && renderProfile()}
                {currentTab === 'settings' && renderPlaceholder('Ajustes', '⚙️')}
                {currentTab === 'messages' && renderPlaceholder('Mensajes', '💬')}
            </View>
            <View className="bg-white border-t border-gray-200 flex-row justify-around items-center pb-6 pt-3 h-[10%]">
                <TouchableOpacity onPress={() => setCurrentTab('discover')} className="items-center">
                    <Icons.Discover active={currentTab === 'discover'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'discover' ? 'text-indigo-600 font-bold' : 'text-gray-400'}`}>Descubre</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCurrentTab('messages')} className="items-center">
                    <Icons.Messages active={currentTab === 'messages'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'messages' ? 'text-indigo-600 font-bold' : 'text-gray-400'}`}>Mensajes</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCurrentTab('profile')} className="items-center">
                    <Icons.Profile active={currentTab === 'profile'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'profile' ? 'text-indigo-600 font-bold' : 'text-gray-400'}`}>Perfil</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCurrentTab('settings')} className="items-center">
                    <Icons.Settings active={currentTab === 'settings'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'settings' ? 'text-indigo-600 font-bold' : 'text-gray-400'}`}>Ajustes</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default App;