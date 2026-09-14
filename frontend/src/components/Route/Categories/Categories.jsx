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
            <div className={`${styles.section} hidden sm:block `}>
                <div
                    className={`branding my-8 flex justify-between w-full shadow-2xs bg-white p-5 rounded-xl border border-gray-100`}
                >
                    {brandingData &&
                        brandingData.map((i, index) => (
                            <div className='flex items-center gap-3' key={index}>
                                <div className="text-[#ee4d2d]">
                                    {i.icon}
                                </div>
                                <div>
                                    <h3 className='font-semibold text-sm text-gray-800 tracking-tight'>{i.title}</h3>
                                    <p className="text-xs text-gray-500 font-normal mt-0.5">{i.Description}</p>
                                </div>
                            </div>
                        ))
                    }
                </div>
            </div>

            {/* categories */}
            <div
                className={`${styles.section} bg-white p-5 rounded-xl border border-gray-100 shadow-2xs mb-10`}
                id="categories"
            >
                <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-800 tracking-tight">
                        DANH MỤC SẢN PHẨM
                    </h3>
                    <span className="text-xs text-gray-500 font-normal">
                        Danh mục nổi bật trên sàn Shopee
                    </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
                    {
                        categories &&
                        categories.map((i) => {
                            const handleSubmit = (i) => {
                                navigate(`/products?category=${i.title}`);
                            }
                            return (
                                <div
                                    className="w-full bg-white border border-gray-100 rounded-xl p-2.5 flex flex-col items-center justify-center text-center cursor-pointer hover:shadow-md hover:border-[#ee4d2d]/30 transition-all group h-[135px]"
                                    key={i.id || i.title}
                                    onClick={() => handleSubmit(i)}
                                >
                                    <img
                                        src={i.image_Url}
                                        className="w-12 h-12 object-cover rounded-md bg-gray-50 border border-gray-100 mb-1.5 shadow-2xs group-hover:scale-105 transition-transform"
                                        alt={i.title}
                                        onError={(e) => {
                                            e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                                        }}
                                    />
                                    <h5 className="text-[12px] font-semibold text-gray-800 group-hover:text-[#ee4d2d] leading-snug line-clamp-1 w-full px-0.5">
                                        {i.title}
                                    </h5>
                                    <p className="text-[10px] text-gray-400 font-normal line-clamp-1 w-full mt-0.5 px-0.5">
                                        {i.subTitle || "Danh mục sàn"}
                                    </p>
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