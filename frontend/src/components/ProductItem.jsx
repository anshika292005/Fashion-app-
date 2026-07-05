import React, { useContext } from 'react'
import { ShopContext } from '../context/ShopContext'
import {Link} from 'react-router-dom'

const ProductItem = ({id,image,name,price}) => {
    
    const {currency} = useContext(ShopContext);

  return (
    <Link onClick={()=>scrollTo(0,0)} className='text-gray-700 cursor-pointer block group bg-white rounded-xl shadow-sm hover:shadow-card transition-all duration-300' to={`/product/${id}`}>
      <div className='overflow-hidden rounded-t-xl relative pb-[125%]'>
        <img className='absolute top-0 left-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-in-out' src={image[0]} alt={name} />
      </div>
      <div className='p-4'>
        <p className='pt-2 pb-1 text-sm font-medium text-gray-800 line-clamp-2'>{name}</p>
        <p className='text-sm font-bold text-gray-900 mt-1'>{currency}{price}</p>
      </div>
    </Link>
  )
}

export default ProductItem
