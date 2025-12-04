import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, SafeAreaView, StatusBar, ActivityIndicator, Alert, Image, Modal } from 'react-native';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import {
    getFirestore,
    doc,
    addDoc,
    setDoc,
    onSnapshot,
    collection,
    query,
    serverTimestamp,
    getDoc
} from 'firebase/firestore';
import { Svg, Path, Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { styled } from 'nativewind';
import * as ImagePicker from 'expo-image-picker';

// --- CONFIGURACIÓN DE FIREBASE ---
let firebaseConfig = {};
try {
    firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
} catch (e) {
    console.log("No firebase config found");
}

const isFirebaseConfigured = firebaseConfig && Object.keys(firebaseConfig).length > 0;

// Inicialización condicional
let app, db, auth;
if (isFirebaseConfigured) {
    try {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);
    } catch (e) {
        console.error("Firebase init failed:", e);
    }
}

// Modelo de datos
const createAdventureModel = (title, details, location, userId, category = 'General') => ({
    id: Math.random().toString(36).substr(2, 9),
    title,
    details,
    location,
    category,
    creatorId: userId,
    timestamp: new Date(),
    participants: [userId]
});

// Iconos (SVG)
const Icons = {
    MapPin: () => (
        <Svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </Svg>
    ),
    Calendar: () => (
        <Svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h.01M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </Svg>
    ),
    UserGroup: () => (
        <Svg className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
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
    // Nav Icons
    Discover: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-orange-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
        </Svg>
    ),
    Profile: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-orange-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </Svg>
    ),
    Settings: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-orange-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </Svg>
    ),
    Messages: ({ active }) => (
        <Svg className={`h-6 w-6 ${active ? 'text-orange-600' : 'text-gray-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <Path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </Svg>
    )
};

const HOBBIES = ["Deporte", "Música", "Viajar", "Cine", "Lectura", "Cocina", "Videojuegos", "Fotografía", "Arte", "Otro"];

const App = () => {
    const [user, setUser] = useState(null);
    const [authMode, setAuthMode] = useState('login');
    const [currentTab, setCurrentTab] = useState('discover');
    const [adventures, setAdventures] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Auth Form States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [username, setUsername] = useState('');
    const [age, setAge] = useState('');
    const [sex, setSex] = useState('Hombre');

    // Profile Edit States
    const [profileImage, setProfileImage] = useState(null);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [description, setDescription] = useState('');
    const [hobby, setHobby] = useState('');
    const [customHobby, setCustomHobby] = useState('');
    const [isHobbyPickerOpen, setIsHobbyPickerOpen] = useState(false);

    // New Adventure State
    const [newAdventure, setNewAdventure] = useState({ title: '', details: '', location: '', category: 'Ocio' });

    // Inicialización Auth
    useEffect(() => {
        if (!isFirebaseConfigured) return;
        const unsubscribe = onAuthStateChanged(auth, async (u) => {
            if (u) {
                setUser(u);
                setAuthMode('app');
                // Cargar datos del perfil
                try {
                    const docSnap = await getDoc(doc(db, "users", u.uid));
                    if (docSnap.exists()) {
                        const data = docSnap.data();
                        setUsername(data.username || '');
                        setFirstName(data.firstName || '');
                        setLastName(data.lastName || '');
                        setDescription(data.description || '');
                        setHobby(data.hobby || '');
                        setProfileImage(data.profileImage || null);
                        if (data.hobby && !HOBBIES.includes(data.hobby) && data.hobby !== 'Otro') {
                            setHobby('Otro');
                            setCustomHobby(data.hobby);
                        }
                    }
                } catch (e) { console.error(e); }
            } else {
                setUser(null);
                setAuthMode('login');
            }
        });
        return () => unsubscribe();
    }, []);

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
        const finalHobby = hobby === 'Otro' ? customHobby : hobby;

        const profileData = {
            username,
            firstName,
            lastName,
            description,
            hobby: finalHobby,
            profileImage
        };

        if (!isFirebaseConfigured) {
            setTimeout(() => {
                setLoading(false);
                Alert.alert("Modo Demo", "Perfil guardado localmente");
            }, 1000);
            return;
        }

        try {
            await setDoc(doc(db, "users", user.uid), profileData, { merge: true });
            Alert.alert("Éxito", "Perfil actualizado correctamente");
        } catch (err) {
            Alert.alert("Error", "No se pudo guardar el perfil");
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async () => {
        setLoading(true);
        setError(null);

        if (!isFirebaseConfigured) {
            setTimeout(() => {
                setUser({ uid: 'demo-user', email: email || 'demo@yavoy.com' });
                setAuthMode('app');
                setLoading(false);
            }, 1000);
            return;
        }

        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (err) {
            setError("Error al iniciar sesión: " + err.message);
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

        if (!isFirebaseConfigured) {
            setTimeout(() => {
                setUser({ uid: 'demo-user', email });
                setAuthMode('app');
                setLoading(false);
                Alert.alert("Modo Demo", `Bienvenido ${username}!`);
            }, 1000);
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const u = userCredential.user;

            await setDoc(doc(db, "users", u.uid), {
                email: u.email,
                username,
                sex,
                age: parseInt(age),
                joinedAt: serverTimestamp()
            });

        } catch (err) {
            setError("Error al registrarse: " + err.message);
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        if (!isFirebaseConfigured) {
            setUser(null);
            setAuthMode('login');
            return;
        }
        await signOut(auth);
    };

    // Fetch Data
    useEffect(() => {
        if (authMode !== 'app' || !user || currentTab !== 'discover') return;

        if (!isFirebaseConfigured) {
            setAdventures([
                {
                    id: 'demo-1',
                    title: 'Cañas de bienvenida',
                    details: 'Para celebrar que la app funciona 🎉',
                    location: 'Bar Pepe',
                    category: 'Ocio',
                    creatorId: 'demo-user',
                    timestamp: new Date(),
                    participants: ['demo-user']
                }
            ]);
            return;
        }

        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const path = `/artifacts/${appId}/public/data/adventures`;
        const q = query(collection(db, path));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetched = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp?.toDate ? doc.data().timestamp.toDate() : new Date(),
                participants: Array.isArray(doc.data().participants) ? doc.data().participants : [],
            }));
            fetched.sort((a, b) => b.timestamp - a.timestamp);
            setAdventures(fetched);
        }, (err) => {
            console.error(err);
        });
        return () => unsubscribe();
    }, [authMode, user, currentTab]);

    const handleCreate = async () => {
        if (!user) return;
        setLoading(true);

        if (!isFirebaseConfigured) {
            const newAdv = createAdventureModel(
                newAdventure.title,
                newAdventure.details,
                newAdventure.location,
                user.uid,
                newAdventure.category
            );
            setAdventures(prev => [newAdv, ...prev]);
            setNewAdventure({ title: '', details: '', location: '', category: 'Ocio' });
            setLoading(false);
            return;
        }

        try {
            const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
            const path = `/artifacts/${appId}/public/data/adventures`;
            await addDoc(collection(db, path), createAdventureModel(
                newAdventure.title,
                newAdventure.details,
                newAdventure.location,
                user.uid,
                newAdventure.category
            ));
            setNewAdventure({ title: '', details: '', location: '', category: 'Ocio' });
        } catch (err) {
            Alert.alert("Error", "No se pudo crear el plan");
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = useCallback(async (advId, participants) => {
        if (!user) return;
        const isParticipating = participants.includes(user.uid);
        const updated = isParticipating
            ? participants.filter(id => id !== user.uid)
            : [...participants, user.uid];

        if (!isFirebaseConfigured) {
            setAdventures(prev => prev.map(adv =>
                adv.id === advId ? { ...adv, participants: updated } : adv
            ));
            return;
        }

        const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
        const path = `/artifacts/${appId}/public/data/adventures/${advId}`;
        try {
            await setDoc(doc(db, path), { participants: updated }, { merge: true });
        } catch (err) {
            console.error(err);
        }
    }, [user]);

    // --- VISTAS ---

    const renderProfile = () => (
        <ScrollView className="flex-1 bg-slate-50">
            <View className="p-6">
                {/* Profile Image */}
                <View className="items-center mb-8">
                    <TouchableOpacity onPress={pickImage} className="relative">
                        <View className="w-32 h-32 rounded-full bg-gray-200 overflow-hidden border-4 border-white shadow-sm items-center justify-center">
                            {profileImage ? (
                                <Image source={{ uri: profileImage }} className="w-full h-full" />
                            ) : (
                                <Svg className="w-20 h-20 text-gray-400" fill="currentColor" viewBox="0 0 24 24">
                                    <Path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" />
                                </Svg>
                            )}
                        </View>
                        <View className="absolute bottom-0 right-0 bg-orange-500 p-2 rounded-full border-2 border-white">
                            <Icons.Camera />
                        </View>
                    </TouchableOpacity>
                </View>

                <View className="space-y-5">
                    {/* Username */}
                    <View>
                        <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Nombre de usuario</Text>
                        <TextInput
                            value={username}
                            onChangeText={setUsername}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-800"
                        />
                    </View>

                    {/* Name & Last Name */}
                    <View className="flex-row gap-3">
                        <View className="flex-1">
                            <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Nombre</Text>
                            <TextInput
                                value={firstName}
                                onChangeText={setFirstName}
                                placeholder="Tu nombre"
                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-800"
                            />
                        </View>
                        <View className="flex-1">
                            <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Apellidos</Text>
                            <TextInput
                                value={lastName}
                                onChangeText={setLastName}
                                placeholder="Tus apellidos"
                                className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-gray-800"
                            />
                        </View>
                    </View>

                    {/* Description */}
                    <View>
                        <View className="flex-row justify-between mb-1">
                            <Text className="text-xs font-bold text-gray-500 uppercase">Descripción</Text>
                            <Text className={`text-xs font-bold ${description.length > 500 ? 'text-red-500' : 'text-gray-400'}`}>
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
                        <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Hobby Principal</Text>
                        <TouchableOpacity
                            onPress={() => setIsHobbyPickerOpen(!isHobbyPickerOpen)}
                            className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 flex-row justify-between items-center"
                        >
                            <Text className={hobby ? "text-gray-800" : "text-gray-400"}>{hobby || "Selecciona un hobby"}</Text>
                            <Icons.ChevronDown />
                        </TouchableOpacity>

                        {isHobbyPickerOpen && (
                            <View className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 max-h-48">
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

                    {/* Save Button */}
                    <TouchableOpacity
                        onPress={handleSaveProfile}
                        disabled={loading}
                        className="w-full bg-orange-600 py-4 rounded-xl shadow-lg shadow-orange-200 mt-4 mb-10"
                    >
                        {loading ? <ActivityIndicator color="white" /> : (
                            <Text className="text-white text-center font-bold text-lg">Guardar Perfil</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </ScrollView>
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
                            <TextInput
                                value={newAdventure.title}
                                onChangeText={text => setNewAdventure({ ...newAdventure, title: text })}
                                placeholder="Ej: Cañas en el centro..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm"
                            />
                        </View>

                        <View className="flex-row gap-3">
                            <View className="flex-1">
                                <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Categoría</Text>
                                <TextInput
                                    value={newAdventure.category}
                                    onChangeText={text => setNewAdventure({ ...newAdventure, category: text })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-sm"
                                />
                            </View>
                            <View className="flex-1">
                                <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Dónde/Cuándo</Text>
                                <TextInput
                                    value={newAdventure.location}
                                    onChangeText={text => setNewAdventure({ ...newAdventure, location: text })}
                                    placeholder="Mañana, 18h..."
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm"
                                />
                            </View>
                        </View>

                        <View>
                            <Text className="text-xs font-bold text-gray-500 uppercase mb-1">Detalles</Text>
                            <TextInput
                                multiline
                                numberOfLines={3}
                                value={newAdventure.details}
                                onChangeText={text => setNewAdventure({ ...newAdventure, details: text })}
                                placeholder="Cuéntanos más para convencer a la gente..."
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-sm"
                                style={{ textAlignVertical: 'top' }}
                            />
                        </View>

                        <TouchableOpacity
                            onPress={handleCreate}
                            disabled={loading}
                            className="w-full bg-orange-600 py-3.5 rounded-xl shadow-lg shadow-orange-200 flex-row justify-center items-center"
                        >
                            {loading ? (
                                <ActivityIndicator color="white" />
                            ) : (
                                <>
                                    <Icons.Plus />
                                    <Text className="text-white font-bold ml-2">Lanzar Plan</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                <View className="space-y-6 pb-20">
                    <View className="flex-row items-center justify-between mb-4">
                        <Text className="text-2xl font-black text-gray-800">Últimos Yavoy</Text>
                        <View className="bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
                            <Text className="text-sm font-medium text-gray-500">{adventures.length} planes activos</Text>
                        </View>
                    </View>

                    {adventures.map(item => {
                        const isMe = item.creatorId === user.uid;
                        const joined = item.participants.includes(user.uid);
                        return (
                            <View key={item.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 flex flex-col mb-4">
                                <View className="p-5 flex-grow">
                                    <View className="flex-row justify-between items-start mb-2">
                                        <View className="bg-orange-50 px-2 py-1 rounded-md">
                                            <Text className="text-xs font-bold tracking-wider uppercase text-coral-600">
                                                {item.category || 'General'}
                                            </Text>
                                        </View>
                                        {isMe && (
                                            <View className="bg-gray-100 px-2 py-1 rounded-full">
                                                <Text className="text-xs text-gray-500">Tu plan</Text>
                                            </View>
                                        )}
                                    </View>
                                    <Text className="text-xl font-bold text-gray-800 mb-2 leading-tight">{item.title}</Text>
                                    <Text className="text-gray-600 text-sm mb-4" numberOfLines={3}>{item.details}</Text>

                                    <View className="flex-col space-y-1">
                                        <View className="flex-row items-center">
                                            <Icons.MapPin />
                                            <Text className="text-xs text-gray-500">{item.location || 'Ubicación pendiente'}</Text>
                                        </View>
                                        <View className="flex-row items-center">
                                            <Icons.Calendar />
                                            <Text className="text-xs text-gray-500">{item.timestamp.toLocaleDateString()}</Text>
                                        </View>
                                    </View>
                                </View>

                                <View className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex-row justify-between items-center">
                                    <View className="flex-row items-center">
                                        <Icons.UserGroup />
                                        <Text className="text-gray-700 text-sm font-medium ml-1">{item.participants.length}</Text>
                                    </View>
                                    <TouchableOpacity
                                        onPress={() => handleToggle(item.id, item.participants)}
                                        disabled={loading}
                                        className={`px-5 py-2 rounded-xl ${joined ? 'bg-white border-2 border-red-500' : 'bg-orange-500 shadow-lg shadow-orange-200'}`}
                                    >
                                        <Text className={`text-sm font-bold ${joined ? 'text-red-500' : 'text-white'}`}>
                                            {joined ? 'Me bajo' : 'Me apunto'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })}

                    {adventures.length === 0 && !loading && (
                        <View className="items-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                            <Text className="text-6xl mb-4">🦗</Text>
                            <Text className="text-xl font-bold text-gray-400">Todo muy tranquilo...</Text>
                            <Text className="text-gray-400">¡Sé el primero en romper el hielo!</Text>
                        </View>
                    )}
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

    // --- PANTALLAS PRINCIPALES ---

    if (authMode === 'login' || authMode === 'register') {
        return (
            <SafeAreaView className="flex-1 bg-white justify-center p-6">
                <StatusBar barStyle="dark-content" />
                <View className="items-center mb-10">
                    <Image
                        source={require('./assets/logo.png')}
                        style={{ width: 100, height: 100, borderRadius: 20 }}
                        className="mb-4"
                    />
                    <Text className="text-4xl font-black tracking-tighter text-gray-800">Yavoy</Text>
                    <Text className="text-gray-500 mt-2">¿Te apuntas o qué?</Text>
                </View>

                <View className="space-y-4">
                    {error && <Text className="text-red-500 text-center mb-2">{error}</Text>}

                    <TextInput
                        placeholder="Correo electrónico"
                        value={email}
                        onChangeText={setEmail}
                        autoCapitalize="none"
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5"
                    />
                    <TextInput
                        placeholder="Contraseña"
                        value={password}
                        onChangeText={setPassword}
                        secureTextEntry
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5"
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
                                        className={`flex-1 py-3 rounded-xl border ${sex === option ? 'bg-orange-100 border-orange-500' : 'bg-gray-50 border-gray-200'}`}
                                    >
                                        <Text className={`text-center font-bold ${sex === option ? 'text-orange-600' : 'text-gray-500'}`}>{option}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    )}

                    <TouchableOpacity
                        onPress={authMode === 'login' ? handleLogin : handleRegister}
                        disabled={loading}
                        className="w-full bg-orange-600 py-4 rounded-xl shadow-lg shadow-orange-200 mt-4"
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
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-slate-50 pt-8">
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View className="bg-white border-b border-gray-200 px-4 py-3 shadow-sm z-50">
                <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center space-x-2">
                        <Image
                            source={require('./assets/logo.png')}
                            style={{ width: 32, height: 32, borderRadius: 8 }}
                        />
                        <Text className="text-2xl font-black tracking-tighter text-gray-800 ml-2">Yavoy</Text>
                    </View>
                    <TouchableOpacity onPress={handleLogout} className="bg-gray-100 p-2 rounded-full">
                        <Icons.Logout />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Content Area */}
            <View className="flex-1">
                {currentTab === 'discover' && renderDiscover()}
                {currentTab === 'profile' && renderProfile()}
                {currentTab === 'settings' && renderPlaceholder('Ajustes', '⚙️')}
                {currentTab === 'messages' && renderPlaceholder('Mensajes', '💬')}
            </View>

            {/* Bottom Navigation Bar */}
            <View className="bg-white border-t border-gray-200 flex-row justify-around items-center pb-6 pt-3 h-[10%]">
                <TouchableOpacity onPress={() => setCurrentTab('discover')} className="items-center">
                    <Icons.Discover active={currentTab === 'discover'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'discover' ? 'text-orange-600 font-bold' : 'text-gray-400'}`}>Descubre</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCurrentTab('messages')} className="items-center">
                    <Icons.Messages active={currentTab === 'messages'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'messages' ? 'text-orange-600 font-bold' : 'text-gray-400'}`}>Mensajes</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCurrentTab('profile')} className="items-center">
                    <Icons.Profile active={currentTab === 'profile'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'profile' ? 'text-orange-600 font-bold' : 'text-gray-400'}`}>Perfil</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setCurrentTab('settings')} className="items-center">
                    <Icons.Settings active={currentTab === 'settings'} />
                    <Text className={`text-xs mt-1 ${currentTab === 'settings' ? 'text-orange-600 font-bold' : 'text-gray-400'}`}>Ajustes</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default App;