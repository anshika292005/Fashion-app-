import { createContext, useEffect, useMemo, useState } from "react";
import { products } from "../assets/assets";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export const ShopContext = createContext();

const ShopContextProvider = (props) => {

    const currency = '₹';
    const delivery_fee = 10;
    const navigate = useNavigate();
    const isGitHubPages = typeof window !== 'undefined' && window.location.hostname.endsWith('github.io');
    const shouldUseHostedBackend = !isGitHubPages || import.meta.env.VITE_FORCE_BACKEND === 'true';
    const backendUrl = shouldUseHostedBackend ? (import.meta.env.VITE_BACKEND_URL || '').trim() : '';
    const [search, setSearch] = useState('');
    const [showSearch, setShowSearch] = useState(false);
    const [cartItems, setCartItems] = useState({});
    const [token, setToken] = useState('');
    const [orders, setOrders] = useState([]);
    const canUseBackend = Boolean(backendUrl);

    const addToCart = async (itemId, size) => {

        if (!size) {
            toast.error('Select product size');
            return;
        }

        let cartData = structuredClone(cartItems);

        if (cartData[itemId]) {
            if (cartData[itemId][size]) {
                cartData[itemId][size] += 1;
            }
            else {
                cartData[itemId][size] = 1;
            }
        }
        else {
            cartData[itemId] = {};
            cartData[itemId][size] = 1
        }
        setCartItems(cartData)

    }

    const updateQuantity = async (itemId, size, quantity) => {

        let cartData = structuredClone(cartItems);
        cartData[itemId][size] = quantity;
        setCartItems(cartData);

    }

    const getCartCount = () => {
        let totalCount = 0;
        for (const items in cartItems) {
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0) {
                        totalCount += cartItems[items][item];
                    }
                } catch (error) {
                }
            }
        }
        return totalCount;
    }

    const getCartAmount = () => {
        let totalAmount = 0;
        for (const items in cartItems) {
            let itemInfo = products.find((product) => product._id === items);
            if (!itemInfo) continue;
            for (const item in cartItems[items]) {
                try {
                    if (cartItems[items][item] > 0) {
                        totalAmount += itemInfo.price * cartItems[items][item];
                    }
                } catch (error) {
                }
            }
        }
        return totalAmount;
    }

    const clearCart = () => setCartItems({});

    const saveLocalOrder = (order) => {
        const nextOrders = [
            {
                ...order,
                _id: globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now()}`,
                status: 'Order Placed',
                payment: order.payment || false,
                paymentMethod: order.paymentMethod || 'COD',
                date: Date.now()
            },
            ...orders
        ];
        setOrders(nextOrders);
        localStorage.setItem('orders', JSON.stringify(nextOrders));
    }

    const contextProducts = useMemo(() => products.filter((product) => product && product._id), []);

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedCart = localStorage.getItem('cartItems');
        const storedOrders = localStorage.getItem('orders');

        if (!token && storedToken) {
            setToken(storedToken)
        }
        if (storedCart) {
            setCartItems(JSON.parse(storedCart))
        }
        if (storedOrders) {
            setOrders(JSON.parse(storedOrders))
        }
    }, [])

    useEffect(() => {
        localStorage.setItem('cartItems', JSON.stringify(cartItems));
    }, [cartItems])

    const value = {
        currency, delivery_fee,
        products: contextProducts,
        backendUrl,
        canUseBackend,
        navigate,
        search, setSearch,
        showSearch, setShowSearch,
        addToCart, updateQuantity,
        cartItems, setCartItems,
        clearCart,
        orders, setOrders, saveLocalOrder,
        token, setToken,
        getCartCount, getCartAmount

    }

    return (
        <ShopContext.Provider value={value}>
            {props.children}
        </ShopContext.Provider>
    )


}

export default ShopContextProvider;
