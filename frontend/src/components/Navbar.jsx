import React, { useContext, useState } from 'react'
import {assets} from '../assets/assets'
import { Link, NavLink } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';

const Navbar = () => {

    const [visible,setVisible] = useState(false);
    const {setShowSearch , getCartCount , navigate, token, setToken, setCartItems} = useContext(ShopContext);

    const logout = () => {
        navigate('/login')
        localStorage.removeItem('token')
        setToken('')
        setCartItems({})
    }

  return (
    <div className='fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm'>
      <div className='px-4 sm:px-[5vw] md:px-[7vw] lg:px-[9vw] flex items-center justify-between py-4 font-medium max-w-[1600px] mx-auto'>
        <Link to='/'><img src={assets.logo} className='w-32 transition-transform hover:scale-105' alt="Logo" /></Link>

        <ul className='hidden sm:flex gap-8 text-sm text-gray-700 font-semibold tracking-wide'>
          <NavLink to='/' className='relative group'>
              <p className='hover:text-black transition-colors'>HOME</p>
              <hr className='w-0 h-[2px] bg-gray-900 group-hover:w-full transition-all duration-300 absolute -bottom-1 left-0 border-none' />
          </NavLink>
          <NavLink to='/collection' className='relative group'>
              <p className='hover:text-black transition-colors'>COLLECTION</p>
              <hr className='w-0 h-[2px] bg-gray-900 group-hover:w-full transition-all duration-300 absolute -bottom-1 left-0 border-none' />
          </NavLink>
          <NavLink to='/about' className='relative group'>
              <p className='hover:text-black transition-colors'>ABOUT</p>
              <hr className='w-0 h-[2px] bg-gray-900 group-hover:w-full transition-all duration-300 absolute -bottom-1 left-0 border-none' />
          </NavLink>
          <NavLink to='/contact' className='relative group'>
              <p className='hover:text-black transition-colors'>CONTACT</p>
              <hr className='w-0 h-[2px] bg-gray-900 group-hover:w-full transition-all duration-300 absolute -bottom-1 left-0 border-none' />
          </NavLink>
        </ul>

        <div className='flex items-center gap-5 sm:gap-7'>
              <img onClick={()=> { setShowSearch(true); navigate('/collection') }} src={assets.search_icon} className='w-5 cursor-pointer hover:scale-110 transition-transform' alt="Search" />
              
              <Link to='/cart' className='relative hover:scale-110 transition-transform'>
                  <img src={assets.cart_icon} className='w-5 min-w-[20px]' alt="Cart" />
                  <p className='absolute -right-2 -bottom-2 w-4.5 h-4.5 text-center leading-tight bg-black text-white aspect-square rounded-full text-[10px] font-bold flex items-center justify-center'>{getCartCount()}</p>
              </Link> 
              <img onClick={()=>setVisible(true)} src={assets.menu_icon} className='w-6 cursor-pointer sm:hidden hover:scale-110 transition-transform' alt="Menu" /> 
        </div>

          {/* Sidebar menu for small screens */}
          <div className={`fixed top-0 right-0 bottom-0 overflow-hidden bg-white z-50 transition-all duration-300 shadow-2xl ${visible ? 'w-[75vw]' : 'w-0'}`}>
                  <div className='flex flex-col text-gray-800 h-full'>
                      <div onClick={()=>setVisible(false)} className='flex items-center gap-4 p-5 border-b cursor-pointer hover:bg-gray-50 transition-colors'>
                          <img className='h-4 rotate-180' src={assets.dropdown_icon} alt="Back" />
                          <p className='font-semibold'>Back</p>
                      </div>
                      <div className='flex flex-col pt-4 gap-2 px-4'>
                        <NavLink onClick={()=>setVisible(false)} className='py-3 pl-4 rounded-lg hover:bg-gray-100 transition-colors font-medium text-lg' to='/'>HOME</NavLink>
                        <NavLink onClick={()=>setVisible(false)} className='py-3 pl-4 rounded-lg hover:bg-gray-100 transition-colors font-medium text-lg' to='/collection'>COLLECTION</NavLink>
                        <NavLink onClick={()=>setVisible(false)} className='py-3 pl-4 rounded-lg hover:bg-gray-100 transition-colors font-medium text-lg' to='/about'>ABOUT</NavLink>
                        <NavLink onClick={()=>setVisible(false)} className='py-3 pl-4 rounded-lg hover:bg-gray-100 transition-colors font-medium text-lg' to='/contact'>CONTACT</NavLink>
                      </div>
                  </div>
          </div>
          {/* Overlay for Sidebar */}
          {visible && <div onClick={()=>setVisible(false)} className='fixed inset-0 bg-black/40 z-40 sm:hidden backdrop-blur-sm'></div>}
      </div>
    </div>
  )
}

export default Navbar
