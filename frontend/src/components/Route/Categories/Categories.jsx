import React, { useEffect, useState } from 'react'
import { useNavigate } from "react-router-dom";
import { brandingData } from "../../../static/data";
import { getAllCategories } from "../../../utils/categoryHelper";
import styles from '../../../styles/styles'

const Categories = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);

    const loadData = () => {
        setCategories(getAllCategories());
    };

    useEffect(() => {
        loadData();
        const handleUpdate = () => loadData();
        window.addEventListener("shopee_categories_updated", handleUpdate);
        return () => {
            window.removeEventListener("shopee_categories_updated", handleUpdate);
        };
    }, []);

    return (
        <>
            <div className={`${styles.section}  hidden sm:block `}>
                <div
                    className={`branding my-12 flex justify-between w-full shadow-sm bg-white p-5 rounded-md`}
                >
                    {brandingData &&
                        brandingData.map((i, index) => (
                            <div className='flex items-start' key={index}>
                                {i.icon}
                                <div className='px-3'>
                                    <h3 className='font-bold text-sm md:text-base'>{i.title}</h3>
                                    <p className="text-xs md:text-sm">{i.Description}</p>
                                </div>
                            </div>
                        ))
                    }
                </div>
            </div>

            {/* categories */}
            <div
                className={`${styles.section} bg-white p-6 rounded-lg mb-12`}
                id="categories"
            >
                <div className="grid grid-cols-1 gap-[5px] md:grid-cols-2 md:gap-[10px] lg:grid-cols-4 lg:gap-[20px] xl:grid-cols-5 xl:gap-[30px]">
                    {
                        categories &&
                        categories.map((i) => {
                            const handleSubmit = (i) => {
                                navigate(`/products?category=${i.title}`);
                            }
                            return (
                                <div
                                    className="w-full h-[100px] flex items-center justify-between cursor-pointer overflow-hidden p-2 hover:bg-gray-50 rounded transition-colors"
                                    key={i.id || i.title}
                                    onClick={() => handleSubmit(i)}
                                >
                                    <h5 className={`text-[16px] leading-[1.3] font-medium pr-2`}>{i.title}</h5>
                                    <img
                                        src={i.image_Url}
                                        className="w-[80px] h-[80px] object-cover rounded-md flex-shrink-0"
                                        alt={i.title}
                                    />
                                </div>
                            )
                        })
                    }
                </div>
            </div>
        </>
    )
}

export default Categories