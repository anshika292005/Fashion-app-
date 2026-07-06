import React, { useContext, useState } from 'react'
import {assets} from '../assets/assets'
import { Link, NavLink } from 'react-router-dom'
import { ShopContext } from '../context/ShopContext';

const Navbar = () => {

    const [visible,setVisible] = useState(false);
    const {setShowSearch , getCartCount , navigate} = useContext(ShopContext);
    const mobileLinkClass = ({ isActive }) =>
      `flex h-12 items-center justify-between rounded-md px-4 text-[13px] font-semibold tracking-wide transition-colors ${
        isActive ? 'bg-gray-100 text-gray-950' : 'text-gray-700 hover:bg-gray-50'
      }`;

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

          {/* Overlay for Sidebar */}
          {visible && <div onClick={()=>setVisible(false)} className='fixed inset-0 bg-black/40 z-40 sm:hidden backdrop-blur-sm'></div>}

          {/* Sidebar menu for small screens */}
          <div className={`fixed top-0 right-0 h-screen overflow-hidden bg-white z-50 transition-all duration-300 shadow-2xl sm:hidden ${visible ? 'w-[82vw] max-w-[330px] opacity-100' : 'w-0 opacity-0'}`}>
                  <div className='flex min-h-screen flex-col text-gray-800 bg-white'>
                      <div className='flex items-center justify-between border-b px-5 py-4'>
                          <div>
                            <p className='text-[11px] font-semibold uppercase tracking-[0.28em] text-gray-400'>Borcelle</p>
                            <p className='text-lg font-semibold leading-tight text-gray-900'>Menu</p>
                          </div>
                          <button onClick={()=>setVisible(false)} type='button' className='flex h-9 w-9 items-center justify-center rounded-full hover:bg-gray-100 transition-colors' aria-label='Close menu'>
                              <img className='h-3.5 w-3.5 object-contain' src={assets.cross_icon} alt="" />
                          </button>
                      </div>
                      <div className='flex flex-col flex-1 gap-1 overflow-y-auto px-4 py-4 bg-white'>
                        <NavLink onClick={()=>setVisible(false)} className={mobileLinkClass} to='/'>HOME</NavLink>
                        <NavLink onClick={()=>setVisible(false)} className={mobileLinkClass} to='/collection'>COLLECTION</NavLink>
                        <NavLink onClick={()=>setVisible(false)} className={({ isActive }) => `${mobileLinkClass({ isActive })} justify-between`} to='/cart'>
                          <span className='flex items-center gap-3'>
                            <img className='h-5 w-5 object-contain' src={assets.cart_icon} alt="" />
                            CART
                          </span>
                          <span className='flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1.5 text-[11px] text-white'>{getCartCount()}</span>
                        </NavLink>
                        <NavLink onClick={()=>setVisible(false)} className={mobileLinkClass} to='/orders'>ORDERS</NavLink>
                      </div>
                  </div>
          </div>
      </div>
    </div>
  )
}

export default Navbar
