import React from "react";
import { useNavigate } from "react-router-dom";
import styles from "../../styles/styles";
import { getAllCategories } from "../../utils/categoryHelper";

const DropDown = ({ categoriesData: propCategoriesData, setDropDown }) => {
    const navigate = useNavigate();
    const categoriesData = propCategoriesData || getAllCategories();

    const submitHandle = (i) => {
        navigate(`/products?category=${i.title}`);
        setDropDown(false);
        window.location.reload();
    };
    return (
        <div className="pb-4 w-[270px] bg-[#fff] absolute z-30 rounded-b-md shadow-sm">
            {categoriesData &&
                categoriesData.map((i, index) => (
                    <div
                        key={i.id || index}
                        className={`${styles.noramlFlex} hover:bg-gray-50 transition-colors`}
                        onClick={() => submitHandle(i)}
                    >
                        <img
                            src={i.image_Url}
                            style={{
                                width: "25px",
                                height: "25px",
                                objectFit: "contain",
                                marginLeft: "10px",
                                userSelect: "none",
                            }}
                            alt={i.title}
                        />
                        <h3 className="m-3 cursor-pointer select-none text-sm font-medium text-gray-700">{i.title}</h3>
                    </div>
                ))}
        </div>
    );
};

export default DropDown;