import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title';
import ProductItem from './ProductItem';

const LatestCollection = () => {

    const { products } = useContext(ShopContext);
    const [latestProducts,setLatestProducts] = useState([]);

    useEffect(()=>{
        setLatestProducts(products.slice(0,10));
    },[products])

  return (
    <div className='my-16'>
      <div className='text-center py-10'>
          <Title text1={'LATEST'} text2={'COLLECTIONS'} />
          <p className='w-full sm:w-3/4 md:w-2/3 m-auto text-sm md:text-base text-gray-500 mt-4 leading-relaxed'>
            Discover the latest trends and must-haves in our new collection. From stylish essentials to unique pieces, find everything you need to elevate your wardrobe. Shop now and stay ahead of the style curve.
          </p>
      </div>

      {/* Rendering Products */}
      <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 gap-y-10 px-2 sm:px-0'>
        {
          latestProducts.map((item,index)=>(
            <ProductItem key={index} id={item._id} image={item.image} name={item.name} price={item.price} />
          ))
        }
      </div>
    </div>
  )
}

export default LatestCollection
