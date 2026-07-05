import React from 'react'
import { assets } from '../assets/assets'

const Hero = () => {
  return (
    <div className='flex flex-col sm:flex-row bg-white rounded-2xl shadow-soft overflow-hidden mt-6 mb-12 border border-gray-100'>
      {/* Hero Left Side */}
      <div className='w-full sm:w-1/2 flex items-center justify-center py-16 px-8 sm:py-0 bg-gradient-to-br from-primary-50 to-white'>
            <div className='text-gray-800 animate-fade-in'>
                <div className='flex items-center gap-3 mb-2'>
                    <p className='w-8 md:w-12 h-[2px] bg-gray-800'></p>
                    <p className='font-semibold text-sm md:text-base tracking-widest text-gray-600'>OUR BESTSELLERS</p>
                </div>
                <h1 className='prata-regular text-4xl sm:py-4 lg:text-6xl leading-tight mb-4'>Latest Arrivals</h1>
                <div className='flex items-center gap-3 group cursor-pointer w-max'>
                    <p className='font-bold text-sm md:text-base group-hover:text-black transition-colors'>SHOP NOW</p>
                    <p className='w-8 md:w-12 h-[2px] bg-gray-800 group-hover:w-16 transition-all duration-300'></p>
                </div>
            </div>
      </div>
      {/* Hero Right Side */}
      <div className='w-full sm:w-1/2'>
        <img className='w-full h-full object-cover max-h-[400px] sm:max-h-[500px] hover:scale-105 transition-transform duration-700 ease-out' src={assets.hero_img} alt="Hero" />
      </div>
    </div>
  )
}

export default Hero
