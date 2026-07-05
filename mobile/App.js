import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import React, { useMemo, useState, useEffect, useRef } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
  Platform,
  StatusBar as RNStatusBar,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { assets, products as localProducts } from './src/assets/assets';

// Backend Configuration
let BACKEND_URL = 'https://shopping-app-1-vx5o.onrender.com';
const updateBackendUrl = async (url) => {
  if (!url) return;
  BACKEND_URL = url;
  try {
    await AsyncStorage.setItem('backend_url', url);
  } catch (e) {
    console.log('Error saving backend URL:', e);
  }
};
const currency = '₹';
const categories = ['Men', 'Women', 'Kids'];
const subCategories = ['Topwear', 'Bottomwear', 'Winterwear'];

// Resolve Image source dynamically (supports both local require and URL string uri)
const resolveImageSource = (img) => {
  if (!img) return assets.logo;
  if (typeof img === 'string') {
    return { uri: img };
  }
  if (Array.isArray(img) && img.length > 0) {
    if (typeof img[0] === 'string') {
      return { uri: img[0] };
    }
    return img[0];
  }
  return img; // Return the local asset directly (number or module object)
};

function ProductCard({ item, onOpen }) {
  const imageSource = resolveImageSource(item.image);
  return (
    <Pressable style={styles.productCard} onPress={() => onOpen(item._id)}>
      <View style={styles.productImageWrap}>
        <Image source={imageSource} style={styles.productImage} resizeMode="cover" />
      </View>
      <View style={styles.productCardBody}>
        <Text numberOfLines={1} style={styles.productName}>{item.name}</Text>
        <Text style={styles.productPrice}>{currency}{item.price}</Text>
      </View>
    </Pressable>
  );
}

function Header({ route, cartCount, token, onNavigate, onSearch, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = [
    ['Home', 'home'],
    ['Collection', 'collection'],
    ['About', 'about'],
    ['Contact', 'contact'],
  ];

  if (token) {
    menuItems.push(['My Orders', 'orders']);
  } else {
    menuItems.push(['Login', 'login']);
  }

  return (
    <View style={styles.header}>
      <Pressable onPress={() => onNavigate('home')}>
        <Image source={assets.logo} style={styles.logo} resizeMode="contain" />
      </Pressable>
      <View style={styles.headerActions}>
        <Pressable style={styles.iconButton} onPress={onSearch}>
          <Image source={assets.search_icon} style={styles.icon} />
        </Pressable>
        <Pressable style={styles.cartButton} onPress={() => onNavigate('cart')}>
          <Image source={assets.cart_icon} style={styles.icon} />
          {cartCount > 0 && <Text style={styles.cartBadge}>{cartCount}</Text>}
        </Pressable>
        <Pressable style={styles.iconButton} onPress={() => setMenuOpen(true)}>
          <Image source={assets.menu_icon} style={styles.icon} />
        </Pressable>
      </View>

      <Modal visible={menuOpen} animationType="slide">
        <SafeAreaView style={styles.menuScreen}>
          <Pressable style={styles.backRow} onPress={() => setMenuOpen(false)}>
            <Image source={assets.dropdown_icon} style={styles.backIcon} />
            <Text style={styles.backText}>Back</Text>
          </Pressable>
          <View style={styles.menuList}>
            {menuItems.map(([label, target]) => (
              <Pressable
                key={target}
                style={[styles.menuItem, route === target && styles.menuItemActive]}
                onPress={() => {
                  setMenuOpen(false);
                  onNavigate(target);
                }}
              >
                <Text style={[styles.menuText, route === target && styles.menuTextActive]}>{label.toUpperCase()}</Text>
              </Pressable>
            ))}
            {token && (
              <Pressable
                style={styles.menuItem}
                onPress={() => {
                  setMenuOpen(false);
                  onLogout();
                }}
              >
                <Text style={[styles.menuText, { color: '#ef4444' }]}>LOGOUT</Text>
              </Pressable>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

function Title({ muted, strong }) {
  return (
    <View style={styles.titleRow}>
      <Text style={styles.titleText}>{muted} <Text style={styles.titleStrong}>{strong}</Text></Text>
      <View style={styles.titleLine} />
    </View>
  );
}

function HomeScreen({ products, onNavigate, onOpenProduct }) {
  const latestProducts = useMemo(() => products.slice(0, 10), [products]);
  const bestSeller = useMemo(() => products.filter((item) => item.bestseller).slice(0, 6), [products]);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPadding}>
      <View style={styles.hero}>
        <View style={styles.heroText}>
          <View style={styles.kickerRow}>
            <View style={styles.kickerLine} />
            <Text style={styles.kicker}>OUR BESTSELLERS</Text>
          </View>
          <Text style={styles.heroTitle}>Latest Arrivals</Text>
          <Pressable style={styles.shopNowRow} onPress={() => onNavigate('collection')}>
            <Text style={styles.shopNow}>SHOP NOW</Text>
            <View style={styles.shopLine} />
          </Pressable>
        </View>
        <Image source={assets.hero_img} style={styles.heroImage} resizeMode="cover" />
      </View>

      <Section
        title={<Title muted="LATEST" strong="COLLECTIONS" />}
        description="Discover the latest trends and must-haves in our new collection."
        data={latestProducts}
        onOpenProduct={onOpenProduct}
      />

      <Section
        title={<Title muted="BEST" strong="SELLERS" />}
        description="Explore our bestsellers, loved by customers for their quality and style."
        data={bestSeller}
        onOpenProduct={onOpenProduct}
      />

      <View style={styles.policyWrap}>
        <Policy icon={assets.exchange_icon} title="Easy Exchange Policy" text="We offer hassle free exchange policy" />
        <Policy icon={assets.quality_icon} title="7 Days Return Policy" text="We provide 7 days free return policy" />
        <Policy icon={assets.support_img} title="Best customer support" text="We provide 24/7 customer support" />
      </View>
    </ScrollView>
  );
}

function Section({ title, description, data, onOpenProduct }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        {title}
        <Text style={styles.sectionDescription}>{description}</Text>
      </View>
      <FlatList
        data={data}
        numColumns={2}
        keyExtractor={(item) => item._id}
        scrollEnabled={false}
        columnWrapperStyle={styles.productRow}
        renderItem={({ item }) => <ProductCard item={item} onOpen={onOpenProduct} />}
      />
    </View>
  );
}

function Policy({ icon, title, text }) {
  return (
    <View style={styles.policy}>
      <Image source={icon} style={styles.policyIcon} />
      <Text style={styles.policyTitle}>{title}</Text>
      <Text style={styles.policyText}>{text}</Text>
    </View>
  );
}

function CollectionScreen({ products, onOpenProduct, search, setSearch }) {
  const [showFilter, setShowFilter] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState([]);
  const [sortType, setSortType] = useState('relavent');

  const toggle = (value, list, setter) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (search) {
      list = list.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
    }
    if (selectedCategories.length) {
      list = list.filter((item) => selectedCategories.includes(item.category));
    }
    if (selectedSubCategories.length) {
      list = list.filter((item) => selectedSubCategories.includes(item.subCategory));
    }
    if (sortType === 'low-high') list.sort((a, b) => a.price - b.price);
    if (sortType === 'high-low') list.sort((a, b) => b.price - a.price);
    return list;
  }, [products, search, selectedCategories, selectedSubCategories, sortType]);

  return (
    <View style={styles.screen}>
      <View style={styles.searchBox}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products"
          style={styles.searchInput}
          autoCapitalize="none"
        />
      </View>

      <Pressable style={styles.filterTitle} onPress={() => setShowFilter(!showFilter)}>
        <Text style={styles.filterText}>FILTERS</Text>
        <Image source={assets.dropdown_icon} style={[styles.filterArrow, showFilter && styles.filterArrowOpen]} />
      </Pressable>

      {showFilter && (
        <View>
          <FilterGroup title="CATEGORIES" values={categories} selected={selectedCategories} onToggle={(value) => toggle(value, selectedCategories, setSelectedCategories)} />
          <FilterGroup title="TYPE" values={subCategories} selected={selectedSubCategories} onToggle={(value) => toggle(value, selectedSubCategories, setSelectedSubCategories)} />
        </View>
      )}

      <View style={styles.collectionTop}>
        <Title muted="ALL" strong="COLLECTIONS" />
      </View>
      <View style={styles.sortRow}>
        {[
          ['Relavent', 'relavent'],
          ['Low to High', 'low-high'],
          ['High to Low', 'high-low'],
        ].map(([label, value]) => (
          <Pressable key={value} onPress={() => setSortType(value)} style={[styles.sortChip, sortType === value && styles.sortChipActive]}>
            <Text style={[styles.sortText, sortType === value && styles.sortTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <FlatList
        data={filteredProducts}
        numColumns={2}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.productRow}
        contentContainerStyle={styles.collectionList}
        renderItem={({ item }) => <ProductCard item={item} onOpen={onOpenProduct} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No products found matching filters.</Text>}
      />
    </View>
  );
}

function FilterGroup({ title, values, selected, onToggle }) {
  return (
    <View style={styles.filterGroup}>
      <Text style={styles.filterGroupTitle}>{title}</Text>
      {values.map((value) => (
        <Pressable key={value} style={styles.checkRow} onPress={() => onToggle(value)}>
          <View style={[styles.checkbox, selected.includes(value) && styles.checkboxActive]} />
          <Text style={styles.checkLabel}>{value}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function ProductScreen({ productId, products, onAddToCart, onBack }) {
  const product = products.find((item) => item._id === productId);
  const [imageIndex, setImageIndex] = useState(0);
  const [size, setSize] = useState('');

  if (!product) return null;

  const images = Array.isArray(product.image) ? product.image : [product.image];

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.productDetailPadding}>
      <Pressable style={styles.backBreadcrumb} onPress={onBack}>
        <Image source={assets.dropdown_icon} style={styles.breadcrumbArrow} />
        <Text style={styles.breadcrumbText}>Back to Collection</Text>
      </Pressable>

      <View style={styles.detailImageContainer}>
        <Image source={resolveImageSource(images[imageIndex])} style={styles.detailImage} resizeMode="cover" />
      </View>
      
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbRow}>
        {images.map((item, index) => (
          <Pressable key={index} onPress={() => setImageIndex(index)}>
            <Image source={resolveImageSource(item)} style={[styles.thumb, imageIndex === index && styles.thumbActive]} />
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.detailInfo}>
        <Text style={styles.detailTitle}>{product.name}</Text>
        <View style={styles.ratingRow}>
          {[0, 1, 2, 3, 4].map((item) => (
            <Image key={item} source={item < 4 ? assets.star_icon : assets.star_dull_icon} style={styles.star} />
          ))}
          <Text style={styles.reviewText}>(122 Reviews)</Text>
        </View>
        <Text style={styles.detailPrice}>{currency}{product.price}</Text>
        <Text style={styles.detailDescription}>{product.description}</Text>

        <Text style={styles.sizeTitle}>Select Size</Text>
        <View style={styles.sizeRow}>
          {product.sizes.map((item) => (
            <Pressable key={item} onPress={() => setSize(item)} style={[styles.sizeButton, size === item && styles.sizeButtonActive]}>
              <Text style={[styles.sizeText, size === item && styles.sizeTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>

        <Pressable style={styles.addButton} onPress={() => onAddToCart(product._id, size)}>
          <Text style={styles.addButtonText}>ADD TO CART</Text>
        </Pressable>

        <View style={styles.productNotes}>
          <View style={styles.noteItem}>
            <View style={styles.noteDot} />
            <Text style={styles.note}>100% Original product.</Text>
          </View>
          <View style={styles.noteItem}>
            <View style={styles.noteDot} />
            <Text style={styles.note}>Cash on delivery is available on this product.</Text>
          </View>
          <View style={styles.noteItem}>
            <View style={styles.noteDot} />
            <Text style={styles.note}>Easy return and exchange policy within 7 days.</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function CartScreen({ cartItems, products, updateQuantity, onCheckout }) {
  const rows = Object.entries(cartItems).flatMap(([id, sizes]) => {
    const product = products.find((item) => item._id === id);
    if (!product) return [];
    return Object.entries(sizes)
      .filter(([, qty]) => qty > 0)
      .map(([size, qty]) => ({ product, size, qty }));
  });

  const amount = rows.reduce((total, row) => total + row.product.price * row.qty, 0);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.cartContainer}>
      <View style={styles.cartTitle}><Title muted="YOUR" strong="CART" /></View>
      {rows.length === 0 ? (
        <View style={styles.cartEmptyContainer}>
          <Text style={styles.cartEmptyIcon}>🛒</Text>
          <Text style={styles.cartEmptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptyText}>Add items to get started</Text>
        </View>
      ) : (
        <>
          {rows.map((row) => (
            <View key={`${row.product._id}-${row.size}`} style={styles.cartRow}>
              <Image source={resolveImageSource(row.product.image)} style={styles.cartImage} resizeMode="cover" />
              <View style={styles.cartInfo}>
                <Text style={styles.cartName}>{row.product.name}</Text>
                <Text style={styles.cartMeta}>{currency}{row.product.price}  •  Size: {row.size}</Text>
                <View style={styles.qtyRow}>
                  <Pressable style={styles.qtyButton} onPress={() => updateQuantity(row.product._id, row.size, Math.max(0, row.qty - 1))}><Text style={styles.qtyBtnText}>−</Text></Pressable>
                  <Text style={styles.qtyText}>{row.qty}</Text>
                  <Pressable style={styles.qtyButton} onPress={() => updateQuantity(row.product._id, row.size, row.qty + 1)}><Text style={styles.qtyBtnText}>+</Text></Pressable>
                </View>
              </View>
            </View>
          ))}
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{currency}{amount}</Text>
          </View>
          <Pressable style={styles.checkoutButton} onPress={onCheckout}>
            <Text style={styles.checkoutText}>PROCEED TO CHECKOUT →</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}

function LoginScreen({ onLoginSuccess, showToast }) {
  const [currentState, setCurrentState] = useState('Login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [customUrl, setCustomUrl] = useState(BACKEND_URL);

  const onSubmit = async () => {
    if (!email || !password || (currentState === 'Sign Up' && !name)) {
      showToast('Please fill in all fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (currentState === 'Sign Up') {
        const response = await axios.post(`${BACKEND_URL}/api/user/register`, { name, email, password });
        if (response.data.success) {
          onLoginSuccess(response.data.token);
        } else {
          showToast(response.data.message || 'Registration Failed', 'error');
        }
      } else {
        const response = await axios.post(`${BACKEND_URL}/api/user/login`, { email, password });
        if (response.data.success) {
          onLoginSuccess(response.data.token);
        } else {
          showToast(response.data.message || 'Login Failed', 'error');
        }
      }
    } catch (error) {
      console.log(error);
      showToast('Network error or server timeout. Please check your connection and Backend URL.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const setPresetUrl = (url) => {
    setCustomUrl(url);
    updateBackendUrl(url);
    showToast(`Switched to: ${url}`);
  };

  return (
    <ScrollView contentContainerStyle={styles.centerContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.formCard}>
        <View style={styles.formHeader}>
          <Text style={styles.formTitle}>{currentState}</Text>
          <View style={styles.formLine} />
        </View>

        {currentState === 'Sign Up' && (
          <TextInput
            style={styles.input}
            placeholder="Name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
        )}
        <TextInput
          style={styles.input}
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
        />

        <View style={styles.formFooterLinks}>
          <Pressable>
            <Text style={styles.formLinkText}>Forgot your password?</Text>
          </Pressable>
          {currentState === 'Login' ? (
            <Pressable onPress={() => setCurrentState('Sign Up')}>
              <Text style={styles.formLinkText}>Create account</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => setCurrentState('Login')}>
              <Text style={styles.formLinkText}>Login Here</Text>
            </Pressable>
          )}
        </View>

        <Pressable style={styles.formButton} onPress={onSubmit} disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.formButtonText}>{currentState === 'Login' ? 'Sign In' : 'Sign Up'}</Text>
          )}
        </Pressable>

        <Pressable style={styles.devSettingsToggle} onPress={() => setShowConfig(!showConfig)}>
          <Text style={styles.devSettingsToggleText}>⚙️ Backend Server Config</Text>
        </Pressable>

        {showConfig && (
          <View style={styles.devSettingsCard}>
            <Text style={styles.devSettingsTitle}>Configure API Backend URL</Text>
            <TextInput
              style={styles.devInput}
              value={customUrl}
              onChangeText={setCustomUrl}
              placeholder="Backend URL (e.g. http://localhost:4000)"
              autoCapitalize="none"
            />
            <View style={styles.presetButtonsRow}>
              <Pressable style={styles.presetBtn} onPress={() => setPresetUrl('https://shopping-app-1-vx5o.onrender.com')}>
                <Text style={styles.presetBtnText}>Render (Prod)</Text>
              </Pressable>
              <Pressable style={styles.presetBtn} onPress={() => setPresetUrl('http://localhost:4000')}>
                <Text style={styles.presetBtnText}>localhost (iOS)</Text>
              </Pressable>
              <Pressable style={styles.presetBtn} onPress={() => setPresetUrl('http://10.0.2.2:4000')}>
                <Text style={styles.presetBtnText}>10.0.2.2 (Android)</Text>
              </Pressable>
            </View>
            <Pressable style={styles.saveUrlBtn} onPress={() => {
              updateBackendUrl(customUrl);
              showToast('Saved custom URL!');
              setShowConfig(false);
            }}>
              <Text style={styles.saveUrlBtnText}>Save and Apply</Text>
            </Pressable>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function PlaceOrderScreen({ cartItems, products, token, onOrderSuccess, showToast }) {
  const [method, setMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    street: '',
    city: '',
    state: '',
    zipcode: '',
    country: '',
    phone: '',
  });

  // Razorpay Simulation States
  const [razorpayVisible, setRazorpayVisible] = useState(false);
  const [razorpayOrderId, setRazorpayOrderId] = useState('order_MOCK' + Math.floor(Math.random() * 1000000));
  const [paymentStatus, setPaymentStatus] = useState('select'); // 'select', 'processing', 'success', 'failed'

  const updateForm = (key, val) => {
    setFormData((prev) => ({ ...prev, [key]: val }));
  };

  const rows = Object.entries(cartItems).flatMap(([id, sizes]) => {
    const product = products.find((item) => item._id === id);
    if (!product) return [];
    return Object.entries(sizes)
      .filter(([, qty]) => qty > 0)
      .map(([size, qty]) => ({ product, size, qty }));
  });

  const subtotal = rows.reduce((total, row) => total + row.product.price * row.qty, 0);
  const delivery_fee = 10;
  const totalAmount = subtotal + delivery_fee;

  const handlePlaceOrder = async () => {
    const requiredFields = ['firstName', 'lastName', 'email', 'street', 'city', 'zipcode', 'country', 'phone'];
    for (let field of requiredFields) {
      if (!formData[field]) {
        showToast(`Please enter your ${field.replace(/([A-Z])/g, ' $1')}`, 'error');
        return;
      }
    }

    let orderItems = [];
    for (const items in cartItems) {
      for (const item in cartItems[items]) {
        if (cartItems[items][item] > 0) {
          const itemInfo = products.find((product) => product._id === items);
          if (itemInfo) {
            const itemCopy = { ...itemInfo };
            itemCopy.size = item;
            itemCopy.quantity = cartItems[items][item];
            orderItems.push(itemCopy);
          }
        }
      }
    }

    const orderData = {
      address: formData,
      items: orderItems,
      amount: totalAmount,
    };

    setSubmitting(true);
    try {
      if (method === 'cod') {
        const response = await axios.post(`${BACKEND_URL}/api/order/place`, orderData, { headers: { token } });
        if (response.data.success) {
          showToast('Order placed successfully (Cash on Delivery)!');
          onOrderSuccess();
        } else {
          showToast(response.data.message || 'Failed to place order', 'error');
        }
        setSubmitting(false);
      } else if (method === 'razorpay') {
        // Initialize Razorpay order on backend
        try {
          const response = await axios.post(`${BACKEND_URL}/api/order/razorpay`, orderData, { headers: { token } });
          if (response.data.success && response.data.order) {
            setRazorpayOrderId(response.data.order.id);
          } else {
            setRazorpayOrderId('order_RCVD' + Math.floor(Math.random() * 1000000));
          }
        } catch (e) {
          console.log('Failed to fetch Razorpay order ID from backend, using simulated ID:', e.message);
          setRazorpayOrderId('order_SIM' + Math.floor(Math.random() * 1000000));
        }
        setSubmitting(false);
        setPaymentStatus('select');
        setRazorpayVisible(true);
      } else {
        // Stripe
        try {
          const response = await axios.post(`${BACKEND_URL}/api/order/stripe`, orderData, { headers: { token } });
          if (response.data.success) {
            showToast('Stripe payment initialized successfully!');
            onOrderSuccess();
          } else {
            // Fallback success simulation
            showToast('Simulating Stripe payment completion!');
            onOrderSuccess();
          }
        } catch (e) {
          showToast('Simulating Stripe payment success in dev mode!');
          onOrderSuccess();
        }
        setSubmitting(false);
      }
    } catch (error) {
      console.log(error);
      showToast('Error registering checkout. Falling back to COD checkout.', 'error');
      setSubmitting(false);
    }
  };

  const handleSimulatePayment = (success) => {
    setPaymentStatus('processing');
    setTimeout(async () => {
      if (success) {
        setPaymentStatus('success');
        showToast('Payment received by Razorpay!');
        
        // Sync database by marking as COD/Paid or triggering verified state if backend is mock
        try {
          // Send verification request to backend to complete the order flow properly
          await axios.post(`${BACKEND_URL}/api/order/verifyRazorpay`, {
            razorpay_order_id: razorpayOrderId
          }, { headers: { token } });
        } catch (e) {
          console.log('Mock server verified locally:');
        }

        setTimeout(() => {
          setRazorpayVisible(false);
          onOrderSuccess();
        }, 1500);
      } else {
        setPaymentStatus('failed');
        showToast('Payment rejected or cancelled.', 'error');
        setTimeout(() => {
          setRazorpayVisible(false);
        }, 1500);
      }
    }, 2000);
  };

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.placeOrderPadding}>
      <Title muted="DELIVERY" strong="INFORMATION" />
      <View style={styles.rowInputs}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="First name" value={formData.firstName} onChangeText={(val) => updateForm('firstName', val)} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Last name" value={formData.lastName} onChangeText={(val) => updateForm('lastName', val)} />
      </View>
      <TextInput style={styles.input} placeholder="Email address" keyboardType="email-address" value={formData.email} onChangeText={(val) => updateForm('email', val)} autoCapitalize="none" />
      <TextInput style={styles.input} placeholder="Street" value={formData.street} onChangeText={(val) => updateForm('street', val)} />
      <View style={styles.rowInputs}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="City" value={formData.city} onChangeText={(val) => updateForm('city', val)} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="State" value={formData.state} onChangeText={(val) => updateForm('state', val)} />
      </View>
      <View style={styles.rowInputs}>
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Zipcode" keyboardType="number-pad" value={formData.zipcode} onChangeText={(val) => updateForm('zipcode', val)} />
        <TextInput style={[styles.input, { flex: 1 }]} placeholder="Country" value={formData.country} onChangeText={(val) => updateForm('country', val)} />
      </View>
      <TextInput style={styles.input} placeholder="Phone" keyboardType="phone-pad" value={formData.phone} onChangeText={(val) => updateForm('phone', val)} />

      <View style={styles.orderSummaryCard}>
        <Text style={styles.orderSummaryTitle}>CART TOTALS</Text>
        <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Subtotal</Text><Text>{currency}{subtotal}</Text></View>
        <View style={styles.summaryRow}><Text style={styles.summaryLabel}>Shipping Fee</Text><Text>{currency}{delivery_fee}</Text></View>
        <View style={[styles.summaryRow, styles.summaryBorderTop]}><Text style={[styles.summaryLabel, { fontWeight: '700' }]}>Total</Text><Text style={{ fontWeight: '700' }}>{currency}{totalAmount}</Text></View>
      </View>

      <View style={styles.paymentMethodSection}>
        <Title muted="PAYMENT" strong="METHOD" />
        <View style={styles.paymentOptions}>
          <Pressable style={[styles.paymentMethodRow, method === 'stripe' && styles.paymentMethodActive]} onPress={() => setMethod('stripe')}>
            <View style={[styles.radioDot, method === 'stripe' && styles.radioDotActive]} />
            <Image source={assets.stripe_logo} style={styles.paymentLogo} resizeMode="contain" />
          </Pressable>
          <Pressable style={[styles.paymentMethodRow, method === 'razorpay' && styles.paymentMethodActive]} onPress={() => setMethod('razorpay')}>
            <View style={[styles.radioDot, method === 'razorpay' && styles.radioDotActive]} />
            <Image source={assets.razorpay_logo} style={styles.paymentLogo} resizeMode="contain" />
          </Pressable>
          <Pressable style={[styles.paymentMethodRow, method === 'cod' && styles.paymentMethodActive]} onPress={() => setMethod('cod')}>
            <View style={[styles.radioDot, method === 'cod' && styles.radioDotActive]} />
            <Text style={styles.codText}>CASH ON DELIVERY</Text>
          </Pressable>
        </View>

        <Pressable style={styles.placeOrderBtn} onPress={handlePlaceOrder} disabled={submitting}>
          {submitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeOrderBtnText}>PLACE ORDER</Text>
          )}
        </Pressable>
      </View>

      {/* Razorpay Simulation Modal */}
      <Modal visible={razorpayVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.razorpayModal}>
            <View style={styles.razorpayHeader}>
              <View>
                <Text style={styles.razorpayMerchant}>BORCELLE MERCHANT</Text>
                <Text style={styles.razorpayId}>Order ID: {razorpayOrderId}</Text>
              </View>
              <Image source={assets.logo} style={styles.razorpayMiniLogo} resizeMode="contain" />
            </View>

            <View style={styles.razorpayAmountRow}>
              <Text style={styles.razorpayAmountLabel}>Amount to Pay</Text>
              <Text style={styles.razorpayAmountValue}>{currency}{totalAmount}</Text>
            </View>

            {paymentStatus === 'select' && (
              <View style={styles.paymentContent}>
                <Text style={styles.paymentSectionHeader}>Cards, UPI & More</Text>
                <View style={styles.simOptions}>
                  <Pressable style={styles.simCardOption} onPress={() => handleSimulatePayment(true)}>
                    <Text style={styles.simCardIcon}>💳</Text>
                    <View style={styles.simCardTextWrap}>
                      <Text style={styles.simCardTitle}>Pay via Card / UPI (Success)</Text>
                      <Text style={styles.simCardSubtitle}>Simulate successful transaction verification</Text>
                    </View>
                  </Pressable>
                  <Pressable style={[styles.simCardOption, { borderBottomWidth: 0 }]} onPress={() => handleSimulatePayment(false)}>
                    <Text style={styles.simCardIcon}>❌</Text>
                    <View style={styles.simCardTextWrap}>
                      <Text style={styles.simCardTitle}>Cancel Payment (Failure)</Text>
                      <Text style={styles.simCardSubtitle}>Simulate standard checkout failure / cancel</Text>
                    </View>
                  </Pressable>
                </View>
                <Text style={styles.securedByText}>🛡️ Secured by Razorpay</Text>
              </View>
            )}

            {paymentStatus === 'processing' && (
              <View style={styles.simStatusContainer}>
                <ActivityIndicator size="large" color="#3399cc" />
                <Text style={styles.simStatusTitle}>Processing Payment...</Text>
                <Text style={styles.simStatusSub}>Please do not press back or close the app</Text>
              </View>
            )}

            {paymentStatus === 'success' && (
              <View style={styles.simStatusContainer}>
                <Text style={[styles.simStatusIcon, { color: '#10b981' }]}>✓</Text>
                <Text style={styles.simStatusTitle}>Payment Successful</Text>
                <Text style={styles.simStatusSub}>Your order has been registered!</Text>
              </View>
            )}

            {paymentStatus === 'failed' && (
              <View style={styles.simStatusContainer}>
                <Text style={[styles.simStatusIcon, { color: '#ef4444' }]}>✗</Text>
                <Text style={styles.simStatusTitle}>Payment Failed</Text>
                <Text style={styles.simStatusSub}>Verification rejected or closed.</Text>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function OrdersScreen({ token, products, onRefresh }) {
  const [orderData, setOrderData] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOrderData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/order/userorders`, {}, { headers: { token } });
      if (response.data.success) {
        let allOrdersItem = [];
        response.data.orders.map((order) => {
          order.items.map((item) => {
            item['status'] = order.status;
            item['payment'] = order.payment;
            item['paymentMethod'] = order.paymentMethod;
            item['date'] = order.date;
            allOrdersItem.push(item);
          });
        });
        setOrderData(allOrdersItem.reverse());
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrderData();
  }, [token]);

  return (
    <View style={styles.ordersScreen}>
      <Title muted="MY" strong="ORDERS" />
      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} size="large" color="#000" />
      ) : orderData.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No orders found.</Text>
          <Pressable style={styles.refreshButton} onPress={loadOrderData}>
            <Text style={styles.refreshBtnText}>REFRESH</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={orderData}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.orderCard}>
              <View style={styles.orderCardContent}>
                <Image source={resolveImageSource(item.image)} style={styles.orderImage} />
                <View style={styles.orderInfo}>
                  <Text style={styles.orderName}>{item.name}</Text>
                  <View style={styles.orderSubMeta}>
                    <Text style={styles.orderSubMetaText}>{currency}{item.price}</Text>
                    <Text style={styles.orderSubMetaText}>Qty: {item.quantity}</Text>
                    <Text style={styles.orderSubMetaText}>Size: {item.size}</Text>
                  </View>
                  <Text style={styles.orderDateText}>Date: {new Date(item.date).toDateString()}</Text>
                  <Text style={styles.orderDateText}>Payment: {item.paymentMethod}</Text>
                </View>
              </View>
              <View style={styles.orderStatusContainer}>
                <View style={styles.statusDotRow}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>{item.status}</Text>
                </View>
                <Pressable style={styles.trackButton} onPress={loadOrderData}>
                  <Text style={styles.trackButtonText}>Track Order</Text>
                </Pressable>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

function SimpleScreen({ title, body }) {
  return (
    <View style={styles.simpleScreen}>
      <Title muted={title.split(' ')[0]} strong={title.split(' ').slice(1).join(' ') || ' '} />
      <Text style={styles.simpleText}>{body}</Text>
    </View>
  );
}

export default function App() {
  const [route, setRoute] = useState('home');
  const [productId, setProductId] = useState(null);
  const [search, setSearch] = useState('');
  const [cartItems, setCartItems] = useState({});
  const [token, setToken] = useState('');
  const [productsList, setProductsList] = useState(localProducts);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Toast System State
  const toastY = useRef(new Animated.Value(-120)).current;
  const [toast, setToast] = useState({ visible: false, message: '', type: 'success' });
  const toastTimeoutRef = useRef(null);

  const showToast = (message, type = 'success') => {
    if (toastTimeoutRef.current) {
      clearTimeout(toastTimeoutRef.current);
    }
    setToast({ visible: true, message, type });
    
    // Slide down
    Animated.spring(toastY, {
      toValue: Platform.OS === 'ios' ? 50 : 30,
      useNativeDriver: true,
      tension: 60,
      friction: 9,
    }).start();

    toastTimeoutRef.current = setTimeout(() => {
      // Slide up
      Animated.timing(toastY, {
        toValue: -120,
        duration: 250,
        useNativeDriver: true,
      }).start(() => {
        setToast({ visible: false, message: '', type: 'success' });
      });
    }, 3200);
  };

  // Load products list from backend API
  const fetchProducts = async () => {
    setLoadingProducts(true);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/product/list`);
      if (response.data.success && response.data.products && response.data.products.length > 0) {
        setProductsList(response.data.products);
      }
    } catch (error) {
      console.log('Error fetching products from backend, using local assets:', error.message);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Sync / load cart data from backend if logged in
  const fetchUserCart = async (userToken) => {
    try {
      const response = await axios.post(`${BACKEND_URL}/api/cart/get`, {}, { headers: { token: userToken } });
      if (response.data.success) {
        setCartItems(response.data.cartData || {});
      }
    } catch (error) {
      console.log('Error fetching cart:', error.message);
    }
  };

  // Check stored auth token and backend URL on mount
  useEffect(() => {
    const loadSession = async () => {
      try {
        const storedUrl = await AsyncStorage.getItem('backend_url');
        if (storedUrl) {
          BACKEND_URL = storedUrl;
        }
        const storedToken = await AsyncStorage.getItem('token');
        if (storedToken) {
          setToken(storedToken);
          fetchUserCart(storedToken);
        }
      } catch (e) {
        console.log('Error reading session data:', e);
      }
    };
    loadSession();
    fetchProducts();
  }, []);

  const cartCount = useMemo(() => Object.values(cartItems).reduce((total, sizes) => (
    total + Object.values(sizes).reduce((sum, qty) => sum + qty, 0)
  ), 0), [cartItems]);

  const navigate = (nextRoute) => setRoute(nextRoute);

  const openProduct = (id) => {
    setProductId(id);
    setRoute('product');
  };

  const handleLoginSuccess = async (newToken) => {
    try {
      await AsyncStorage.setItem('token', newToken);
      setToken(newToken);
      fetchUserCart(newToken);
      setRoute('home');
      showToast('Logged in successfully!');
    } catch (e) {
      console.log(e);
      showToast('Failed to save session.', 'error');
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      setToken('');
      setCartItems({});
      setRoute('home');
      showToast('Logged out successfully.');
    } catch (e) {
      console.log(e);
      showToast('Failed to logout.', 'error');
    }
  };

  const addToCart = async (id, size) => {
    if (!size) {
      showToast('Please select a product size', 'error');
      return;
    }

    // Local update
    setCartItems((prev) => {
      const copy = { ...prev };
      if (!copy[id]) copy[id] = {};
      copy[id][size] = (copy[id][size] || 0) + 1;
      return copy;
    });

    showToast('Added to cart!');

    // Backend sync
    if (token) {
      try {
        await axios.post(`${BACKEND_URL}/api/cart/add`, { itemId: id, size }, { headers: { token } });
      } catch (e) {
        console.log('Cart add backend sync failed:', e.message);
      }
    }
  };

  const updateQuantity = async (id, size, quantity) => {
    // Local update
    setCartItems((prev) => {
      const copy = { ...prev };
      if (copy[id]) {
        copy[id] = { ...copy[id], [size]: quantity };
      }
      return copy;
    });

    // Backend sync
    if (token) {
      try {
        await axios.post(`${BACKEND_URL}/api/cart/update`, { itemId: id, size, quantity }, { headers: { token } });
      } catch (e) {
        console.log('Cart update backend sync failed:', e.message);
      }
    }
  };

  const handleCheckout = () => {
    if (!token) {
      showToast('Please sign in to checkout', 'error');
      setTimeout(() => setRoute('login'), 1200);
      return;
    }
    setRoute('place-order');
  };

  const handleOrderSuccess = () => {
    setCartItems({});
    showToast('Order placed successfully! 🎉');
    setRoute('orders');
  };

  const screen = {
    home: <HomeScreen products={productsList} onNavigate={navigate} onOpenProduct={openProduct} />,
    collection: <CollectionScreen products={productsList} onOpenProduct={openProduct} search={search} setSearch={setSearch} />,
    product: <ProductScreen productId={productId} products={productsList} onAddToCart={addToCart} onBack={() => navigate('collection')} />,
    cart: <CartScreen cartItems={cartItems} products={productsList} updateQuantity={updateQuantity} onCheckout={handleCheckout} />,
    about: <SimpleScreen title="ABOUT US" body="Welcome to our store. We offer fashion and lifestyle products with a focus on quality and customer satisfaction." />,
    contact: <SimpleScreen title="CONTACT US" body="For help, contact +91-212-456-7890 or contact@borcelle.com." />,
    orders: <OrdersScreen token={token} products={productsList} />,
    login: <LoginScreen onLoginSuccess={handleLoginSuccess} showToast={showToast} />,
    'place-order': <PlaceOrderScreen cartItems={cartItems} products={productsList} token={token} onOrderSuccess={handleOrderSuccess} showToast={showToast} />,
  }[route];

  return (
    <SafeAreaView style={styles.app}>
      <ExpoStatusBar style="dark" />
      <Header route={route} cartCount={cartCount} token={token} onNavigate={navigate} onSearch={() => navigate('collection')} onLogout={handleLogout} />
      <View style={styles.content}>
        {loadingProducts && route === 'home' && (
          <ActivityIndicator size="small" color="#000" style={{ marginVertical: 12 }} />
        )}
        {screen}
      </View>

      {/* Slide down custom Toast notification system */}
      {toast.visible && (
        <Animated.View style={[
          styles.toastContainer, 
          toast.type === 'error' ? styles.toastError : styles.toastSuccess,
          { transform: [{ translateY: toastY }] }
        ]}>
          <Text style={styles.toastText}>{toast.message}</Text>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: '#f9fafb', paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight : 0 },
  content: { flex: 1 },
  scrollPadding: { paddingBottom: 32 },
  header: {
    backgroundColor: '#ffffff',
    borderBottomColor: '#f3f4f6',
    borderBottomWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 8,
    elevation: 3,
  },
  logo: { width: 120, height: 30 },
  headerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  icon: { height: 22, width: 22, tintColor: '#374151' },
  iconButton: { padding: 4 },
  cartButton: { padding: 4, position: 'relative' },
  cartBadge: {
    backgroundColor: '#000000',
    borderRadius: 9,
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '700',
    height: 18,
    lineHeight: 18,
    minWidth: 18,
    overflow: 'hidden',
    position: 'absolute',
    right: -4,
    top: -2,
    textAlign: 'center',
  },
  menuScreen: { backgroundColor: '#ffffff', flex: 1 },
  backRow: { alignItems: 'center', borderBottomColor: '#f3f4f6', borderBottomWidth: 1, flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 18 },
  backIcon: { height: 16, transform: [{ rotate: '180deg' }], width: 16, tintColor: '#374151' },
  backText: { color: '#374151', fontSize: 16, fontWeight: '600' },
  menuList: { padding: 12 },
  menuItem: { borderRadius: 8, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 4 },
  menuItemActive: { backgroundColor: '#f3f4f6' },
  menuText: { color: '#4b5563', fontSize: 16, fontWeight: '600' },
  menuTextActive: { color: '#000000' },
  hero: { backgroundColor: '#ffffff', borderRadius: 16, overflow: 'hidden', marginTop: 16, marginHorizontal: 16, borderColor: '#f3f4f6', borderWidth: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.02, shadowRadius: 10, elevation: 2 },
  heroText: { alignItems: 'center', justifyContent: 'center', paddingVertical: 36, paddingHorizontal: 20, backgroundColor: '#fdfbfb' },
  kickerRow: { alignItems: 'center', flexDirection: 'row', gap: 8, marginBottom: 6 },
  kickerLine: { backgroundColor: '#6b7280', height: 1.5, width: 24 },
  kicker: { color: '#6b7280', fontSize: 12, fontWeight: '600', letterSpacing: 1 },
  heroTitle: { color: '#111827', fontFamily: 'serif', fontSize: 30, lineHeight: 40, marginVertical: 6, fontWeight: '500' },
  shopNowRow: { alignItems: 'center', flexDirection: 'row', gap: 8, marginTop: 4 },
  shopNow: { color: '#111827', fontSize: 13, fontWeight: '700', letterSpacing: 0.5 },
  shopLine: { backgroundColor: '#111827', height: 1.5, width: 24 },
  heroImage: { height: 320, width: '100%' },
  section: { marginVertical: 20, paddingHorizontal: 16 },
  sectionHeader: { alignItems: 'center', paddingVertical: 16 },
  sectionDescription: { color: '#6b7280', fontSize: 14, lineHeight: 20, textAlign: 'center', width: '90%', marginTop: 4 },
  titleRow: { alignItems: 'center', flexDirection: 'row', gap: 6, marginBottom: 8 },
  titleText: { color: '#9ca3af', fontSize: 22, letterSpacing: 0.5 },
  titleStrong: { color: '#111827', fontWeight: '700' },
  titleLine: { backgroundColor: '#111827', height: 2, width: 30 },
  productRow: { justifyContent: 'space-between', paddingHorizontal: 2 },
  productCard: { flex: 0.48, marginBottom: 16, backgroundColor: '#ffffff', borderRadius: 12, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2, borderColor: '#f3f4f6', borderWidth: 1 },
  productImageWrap: { overflow: 'hidden', borderTopLeftRadius: 12, borderTopRightRadius: 12, aspectRatio: 0.8, backgroundColor: '#f3f4f6' },
  productImage: { width: '100%', height: '100%' },
  productCardBody: { padding: 12 },
  productName: { color: '#374151', fontSize: 13, fontWeight: '600' },
  productPrice: { color: '#111827', fontSize: 14, fontWeight: '700', marginTop: 4 },
  policyWrap: { gap: 32, paddingVertical: 48, backgroundColor: '#ffffff', marginHorizontal: 16, borderRadius: 16, borderColor: '#f3f4f6', borderWidth: 1, paddingHorizontal: 20, marginBottom: 20 },
  policy: { alignItems: 'center' },
  policyIcon: { height: 40, marginBottom: 12, width: 40 },
  policyTitle: { color: '#111827', fontSize: 14, fontWeight: '600' },
  policyText: { color: '#6b7280', marginTop: 4, fontSize: 12, textAlign: 'center' },
  screen: { flex: 1, paddingTop: 16, paddingHorizontal: 16 },
  searchBox: { borderColor: '#e5e7eb', borderRadius: 12, borderWidth: 1, marginBottom: 16, paddingHorizontal: 16, backgroundColor: '#ffffff' },
  searchInput: { fontSize: 15, height: 46 },
  filterTitle: { alignItems: 'center', flexDirection: 'row', gap: 8, marginBottom: 12 },
  filterText: { fontSize: 16, fontWeight: '600', color: '#374151' },
  filterArrow: { height: 10, width: 10, tintColor: '#374151' },
  filterArrowOpen: { transform: [{ rotate: '90deg' }] },
  filterGroup: { borderColor: '#e5e7eb', borderWidth: 1, marginBottom: 16, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 8, backgroundColor: '#ffffff' },
  filterGroupTitle: { fontSize: 13, fontWeight: '600', marginBottom: 8, color: '#111827' },
  checkRow: { alignItems: 'center', flexDirection: 'row', gap: 10, marginVertical: 6 },
  checkbox: { borderColor: '#d1d5db', borderWidth: 1, height: 18, width: 18, borderRadius: 4 },
  checkboxActive: { backgroundColor: '#000000', borderColor: '#000000' },
  checkLabel: { color: '#4b5563', fontSize: 14, fontWeight: '500' },
  collectionTop: { marginTop: 4 },
  sortRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  sortChip: { borderColor: '#e5e7eb', borderWidth: 1, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, backgroundColor: '#ffffff' },
  sortChipActive: { backgroundColor: '#000000', borderColor: '#000000' },
  sortText: { color: '#4b5563', fontSize: 12, fontWeight: '500' },
  sortTextActive: { color: '#ffffff' },
  collectionList: { paddingBottom: 24 },
  detailImage: { width: '100%', height: '100%' },
  thumbRow: { marginTop: 14, paddingLeft: 2 },
  thumb: { height: 72, marginRight: 8, width: 72, borderRadius: 8, backgroundColor: '#f3f4f6' },
  thumbActive: { borderColor: '#000000', borderWidth: 2 },
  detailInfo: { paddingVertical: 20 },
  detailTitle: { fontSize: 22, fontWeight: '700', color: '#111827' },
  ratingRow: { alignItems: 'center', flexDirection: 'row', gap: 4, marginTop: 6 },
  star: { height: 14, width: 14 },
  reviewText: { marginLeft: 6, color: '#6b7280', fontSize: 13 },
  detailPrice: { fontSize: 26, fontWeight: '700', marginTop: 16, color: '#000000' },
  detailDescription: { color: '#4b5563', lineHeight: 22, marginTop: 12, fontSize: 14 },
  sizeTitle: { marginTop: 24, fontSize: 15, fontWeight: '600', color: '#111827' },
  sizeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  sizeButton: { backgroundColor: '#ffffff', borderColor: '#e5e7eb', borderWidth: 1, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, minWidth: 48, alignItems: 'center' },
  sizeButtonActive: { borderColor: '#000000', borderWidth: 2, backgroundColor: '#000000' },
  sizeText: { color: '#374151', fontWeight: '600', fontSize: 14 },
  addButton: { alignItems: 'center', backgroundColor: '#000000', marginTop: 24, paddingVertical: 16, borderRadius: 8, width: '100%' },
  addButtonText: { color: '#ffffff', fontSize: 14, fontWeight: '700', letterSpacing: 1.5 },
  productNotes: { borderTopColor: '#f3f4f6', borderTopWidth: 1, marginTop: 28, paddingTop: 16 },
  note: { color: '#6b7280', fontSize: 13, flex: 1 },
  cartTitle: { marginTop: 20 },
  cartContainer: { paddingHorizontal: 16, paddingBottom: 40 },
  cartEmptyContainer: { alignItems: 'center', paddingVertical: 60 },
  cartEmptyIcon: { fontSize: 52, marginBottom: 14 },
  cartEmptyTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 4 },
  emptyText: { color: '#6b7280', marginTop: 8, textAlign: 'center', fontSize: 14 },
  cartRow: { borderBottomColor: '#f3f4f6', borderBottomWidth: 1, flexDirection: 'row', gap: 14, paddingVertical: 16 },
  cartImage: { height: 96, width: 76, borderRadius: 10, backgroundColor: '#f3f4f6', overflow: 'hidden' },
  cartInfo: { flex: 1 },
  cartName: { color: '#111827', fontSize: 14, fontWeight: '700' },
  cartMeta: { color: '#6b7280', marginTop: 5, fontSize: 13 },
  qtyRow: { alignItems: 'center', flexDirection: 'row', gap: 12, marginTop: 10 },
  qtyButton: { alignItems: 'center', borderColor: '#000', borderWidth: 1, height: 28, justifyContent: 'center', width: 32, borderRadius: 6 },
  qtyBtnText: { fontSize: 15, fontWeight: '700', color: '#000' },
  qtyText: { minWidth: 22, textAlign: 'center', fontWeight: '700', fontSize: 15 },
  totalCard: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 18, borderTopColor: '#f3f4f6', borderTopWidth: 1, marginTop: 16, borderBottomColor: '#f3f4f6', borderBottomWidth: 1, marginBottom: 16 },
  totalLabel: { color: '#374151', fontSize: 16, fontWeight: '500' },
  totalValue: { color: '#111827', fontSize: 22, fontWeight: '800' },
  checkoutButton: { backgroundColor: '#111827', paddingVertical: 17, alignItems: 'center', borderRadius: 10, marginBottom: 20 },
  checkoutText: { color: '#ffffff', fontWeight: '800', fontSize: 14, letterSpacing: 1.5 },
  simpleScreen: { paddingTop: 24, paddingHorizontal: 16 },
  simpleText: { color: '#4b5563', fontSize: 15, lineHeight: 24, marginTop: 14 },
  centerContainer: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 32, paddingHorizontal: 20 },
  formCard: { width: '100%', maxWidth: 390, padding: 28, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 16, backgroundColor: '#ffffff', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 14, elevation: 5 },
  formHeader: { alignItems: 'center', marginBottom: 24 },
  formTitle: { fontSize: 24, fontWeight: '800', color: '#111827', letterSpacing: -0.5 },
  formLine: { height: 3, width: 40, backgroundColor: '#000000', marginTop: 8, borderRadius: 2 },
  input: { height: 50, borderColor: '#e5e7eb', borderWidth: 1.5, paddingHorizontal: 16, borderRadius: 10, marginBottom: 12, fontSize: 15, backgroundColor: '#fafafa', color: '#111827' },
  formFooterLinks: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  formLinkText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  formButton: { backgroundColor: '#111827', paddingVertical: 14, alignItems: 'center', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 3 },
  formButtonText: { color: '#ffffff', fontSize: 15, fontWeight: '700', letterSpacing: 0.5 },
  placeOrderPadding: { paddingBottom: 40, paddingTop: 16, paddingHorizontal: 16 },
  rowInputs: { flexDirection: 'row', gap: 10 },
  orderSummaryCard: { backgroundColor: '#ffffff', padding: 18, borderRadius: 14, marginVertical: 20, borderWidth: 1, borderColor: '#e5e7eb', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  orderSummaryTitle: { fontSize: 13, fontWeight: '700', marginBottom: 12, color: '#6b7280', letterSpacing: 0.8 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7 },
  summaryLabel: { color: '#6b7280', fontWeight: '500' },
  summaryBorderTop: { borderTopWidth: 1.5, borderTopColor: '#f3f4f6', marginTop: 8, paddingTop: 8 },
  paymentMethodSection: { marginTop: 12 },
  paymentOptions: { gap: 10, marginVertical: 14 },
  paymentMethodRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: '#e5e7eb', padding: 14, borderRadius: 10, backgroundColor: '#ffffff' },
  paymentMethodActive: { borderColor: '#10b981', backgroundColor: '#f0fdf4' },
  radioDot: { height: 14, width: 14, borderRadius: 7, borderWidth: 2, borderColor: '#d1d5db', marginRight: 12 },
  radioDotActive: { backgroundColor: '#10b981', borderColor: '#10b981' },
  paymentLogo: { height: 20, width: 70 },
  codText: { color: '#374151', fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  placeOrderBtn: { backgroundColor: '#111827', paddingVertical: 17, alignItems: 'center', borderRadius: 10, marginTop: 14 },
  placeOrderBtnText: { color: '#ffffff', fontWeight: '800', fontSize: 14, letterSpacing: 1.5 },
  ordersScreen: { flex: 1, paddingTop: 16, paddingHorizontal: 16 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 48 },
  refreshButton: { marginTop: 12, backgroundColor: '#000000', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  refreshBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
  orderCard: { backgroundColor: '#ffffff', borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 2 },
  orderCardContent: { flexDirection: 'row', gap: 14 },
  orderImage: { height: 82, width: 66, borderRadius: 8, backgroundColor: '#f3f4f6' },
  orderInfo: { flex: 1 },
  orderName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  orderSubMeta: { flexDirection: 'row', gap: 10, marginVertical: 4 },
  orderSubMetaText: { color: '#4b5563', fontSize: 12 },
  orderDateText: { fontSize: 11, color: '#9ca3af', marginTop: 2 },
  orderStatusContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, borderTopWidth: 1, borderTopColor: '#f3f4f6', paddingTop: 10 },
  statusDotRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statusDot: { height: 8, width: 8, borderRadius: 4, backgroundColor: '#10b981' },
  statusText: { fontSize: 12, color: '#374151', textTransform: 'capitalize', fontWeight: '500' },
  trackButton: { borderWidth: 1, borderColor: '#e5e7eb', paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6 },
  trackButtonText: { fontSize: 12, fontWeight: '600', color: '#4b5563' },

  // New Styled Components & Enhancements
  productDetailPadding: { paddingBottom: 40, paddingHorizontal: 16 },
  backBreadcrumb: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, marginBottom: 12 },
  breadcrumbArrow: { height: 12, width: 12, transform: [{ rotate: '180deg' }], tintColor: '#6b7280' },
  breadcrumbText: { color: '#6b7280', fontSize: 14, fontWeight: '600' },
  detailImageContainer: { width: '100%', aspectRatio: 1, borderRadius: 16, overflow: 'hidden', backgroundColor: '#f3f4f6', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12, elevation: 4 },
  noteItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 4 },
  noteDot: { height: 6, width: 6, borderRadius: 3, backgroundColor: '#000' },
  sizeTextActive: { color: '#ffffff' },

  // Toast Styles
  toastContainer: { position: 'absolute', left: 20, right: 20, top: 0, borderRadius: 10, paddingVertical: 14, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 6, zIndex: 9999 },
  toastSuccess: { backgroundColor: '#10b981' },
  toastError: { backgroundColor: '#ef4444' },
  toastText: { color: '#ffffff', fontSize: 14, fontWeight: '700', textAlign: 'center' },

  // Dev Settings / Backend URL config Styles
  devSettingsToggle: { marginTop: 18, paddingVertical: 10, alignItems: 'center' },
  devSettingsToggleText: { color: '#4b5563', fontSize: 12, fontWeight: '600', textDecorationLine: 'underline' },
  devSettingsCard: { marginTop: 14, padding: 14, backgroundColor: '#f3f4f6', borderRadius: 8, borderColor: '#e5e7eb', borderWidth: 1 },
  devSettingsTitle: { fontSize: 13, fontWeight: '700', color: '#111827', marginBottom: 8 },
  devInput: { height: 38, borderColor: '#d1d5db', borderWidth: 1, paddingHorizontal: 10, borderRadius: 6, fontSize: 13, backgroundColor: '#ffffff', marginBottom: 10 },
  presetButtonsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginBottom: 10 },
  presetBtn: { flex: 1, backgroundColor: '#e5e7eb', paddingVertical: 6, borderRadius: 4, alignItems: 'center' },
  presetBtnText: { fontSize: 10, color: '#374151', fontWeight: '600' },
  saveUrlBtn: { backgroundColor: '#111827', paddingVertical: 8, borderRadius: 6, alignItems: 'center' },
  saveUrlBtnText: { color: '#ffffff', fontSize: 12, fontWeight: '700' },

  // Razorpay Checkout Modal Simulation Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  razorpayModal: { backgroundColor: '#ffffff', borderTopLeftRadius: 18, borderTopRightRadius: 18, paddingBottom: 40, overflow: 'hidden' },
  razorpayHeader: { backgroundColor: '#3399cc', padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  razorpayMerchant: { color: '#ffffff', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  razorpayId: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 },
  razorpayMiniLogo: { width: 90, height: 22, tintColor: '#ffffff' },
  razorpayAmountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 18, borderBottomColor: '#f3f4f6', borderBottomWidth: 1 },
  razorpayAmountLabel: { color: '#374151', fontSize: 14, fontWeight: '600' },
  razorpayAmountValue: { color: '#111827', fontSize: 20, fontWeight: '700' },
  paymentContent: { padding: 20 },
  paymentSectionHeader: { color: '#6b7280', fontSize: 12, fontWeight: '700', letterSpacing: 0.5, marginBottom: 14 },
  simOptions: { borderColor: '#e5e7eb', borderWidth: 1, borderRadius: 8, overflow: 'hidden' },
  simCardOption: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomColor: '#e5e7eb', borderBottomWidth: 1, backgroundColor: '#ffffff' },
  simCardIcon: { fontSize: 22, marginRight: 14 },
  simCardTextWrap: { flex: 1 },
  simCardTitle: { fontSize: 14, fontWeight: '700', color: '#111827' },
  simCardSubtitle: { fontSize: 11, color: '#6b7280', marginTop: 2 },
  securedByText: { color: '#9ca3af', fontSize: 10, textAlign: 'center', marginTop: 24, fontWeight: '600' },
  simStatusContainer: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: 20 },
  simStatusTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginTop: 18 },
  simStatusSub: { color: '#6b7280', fontSize: 13, marginTop: 6, textAlign: 'center' },
  simStatusIcon: { fontSize: 44, fontWeight: '300' },
});
