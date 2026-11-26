
import React from 'react'
import HeroSection from './HeroSection'
import Grocery, { IGrocery } from '@/models/grocery.models'
import connectDb from '@/lib/db'
import GroceryitemCard from './GroceryitemCard'
import CategorySlider from './CategorySlider'

async function UserDashboard({groceryList}:{groceryList:IGrocery[]}) {
  await connectDb()
  const plainGrocery = JSON.parse(JSON.stringify(groceryList));
 
  return (
    <>
      <HeroSection/>
      <CategorySlider/>

      <div className='w-[90%] md:w-[80%] mx-auto mt-10'>
        <h2 className='text-2xl md:text-3xl font-bold text-green-700 mb-6 text-center'>
          Popular Grocery Items
        </h2>

        <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6'>
          {plainGrocery.map((item: any, index: number) => {
            return <GroceryitemCard key={index} item={item}/>
          })}
        </div>
      </div>
    </>
  )
}

export default UserDashboard
