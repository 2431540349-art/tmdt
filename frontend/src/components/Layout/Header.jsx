import React, { useState } from "react";
import { Link } from "react-router-dom";
import styles from "../../styles/styles";
import { productData, categoriesData } from "../../static/data";
import {
  AiOutlineHeart,
  AiOutlineSearch,
  AiOutlineShoppingCart,
} from "../../Assests/phosphorIcons";
import { IoIosArrowDown, IoIosArrowForward } from "../../Assests/phosphorIcons";
import { BiMenuAltLeft } from "../../Assests/phosphorIcons";
import { CgProfile } from "../../Assests/phosphorIcons";
import DropDown from "./DropDown";
import Navbar from "./Navbar";
import { useSelector } from "react-redux";
import { backend_url } from "../../server";
import Cart from "../cart/Cart";
import Wishlist from "../Wishlist/Wishlist";
import { RxCross1 } from "../../Assests/phosphorIcons";

const Header = ({ activeHeading }) => {
  const { isSeller } = useSelector((state) => state.seller);
  const { cart } = useSelector((state) => state.cart);
  const { wishlist } = useSelector((state) => state.wishlist);
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const { allProducts } = useSelector((state) => state.products);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchData, setSearchData] = useState(null);
  const [active, setActive] = useState(false);
  const [dropDown, setDropDown] = useState(false);
  const [openCart, setOpenCart] = useState(false);
  const [openWishlist, setOpenWishlist] = useState(false);
  const [open, setOpen] = useState(false); // mobile menu

  // Handle search change
  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    // Filter products
    const filteredProducts =
      allProducts &&
      allProducts.filter((product) =>
        product.name.toLowerCase().includes(term.toLowerCase())
      );
    setSearchData(filteredProducts);
  };

  window.addEventListener("scroll", () => {
    if (window.scrollY > 70) {
      setActive(true);
    } else {
      setActive(false);
    }
  });

  return (
    <>
      {/* Top Navbar */}
      <div className="bg-shopee-orange w-full hidden 800px:block">
        <div className={`${styles.section} flex items-center justify-between h-[34px] text-white text-[13px]`}>
          <div className="flex items-center gap-4">
            <Link to={`${isSeller ? "/dashboard" : "/shop-create"}`} className="hover:opacity-80">
              {isSeller ? "Kênh Người Bán" : "Trở thành Người bán Shopee"}
            </Link>
            <div className="border-l border-white/40 h-[14px]"></div>
            <span className="cursor-pointer hover:opacity-80">Tải ứng dụng</span>
            <div className="border-l border-white/40 h-[14px]"></div>
            <span className="cursor-pointer hover:opacity-80">Kết nối</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative cursor-pointer hover:opacity-80 flex items-center" onClick={() => setOpenWishlist(true)}>
              <AiOutlineHeart size={18} className="mr-1" />
              <span>Yêu thích ({wishlist && wishlist.length})</span>
            </div>
            <div className="border-l border-white/40 h-[14px]"></div>
            <Link to="/faq" className="hover:opacity-80">Hỗ trợ</Link>
            <div className="border-l border-white/40 h-[14px]"></div>
            {isAuthenticated ? (
               <Link to="/profile" className="flex items-center gap-1 hover:opacity-80">
                  <img src={`${backend_url}${user.avatar}`} className="w-[20px] h-[20px] rounded-full" alt="" />
                  <span>{user.name}</span>
               </Link>
            ) : (
               <>
                 <Link to="/sign-up" className="hover:opacity-80 font-medium">Đăng ký</Link>
                 <div className="border-l border-white/40 h-[14px]"></div>
                 <Link to="/login" className="hover:opacity-80 font-medium">Đăng nhập</Link>
               </>
            )}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className={`${active ? "fixed top-0 left-0 z-50 shadow-md" : ""} bg-shopee-orange w-full hidden 800px:block pb-4 transition-all duration-300`}>
        <div className={`${styles.section} flex items-center justify-between pt-4 pb-2`}>
          {/* Logo */}
          <Link to="/" className="w-[20%]">
             <h1 className="text-white text-4xl font-bold tracking-wider">Shopee</h1>
          </Link>

          {/* Search */}
          <div className="w-[60%] flex flex-col relative">
             <div className="flex bg-white rounded-[2px] p-1 shadow-sm">
                <input
                  type="text"
                  placeholder="Tìm kiếm sản phẩm..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="flex-1 h-[34px] px-3 outline-none text-black text-sm"
                />
                <button className="bg-shopee-orange w-[60px] h-[34px] flex items-center justify-center rounded-[2px] hover:bg-[#d73f22] transition-colors">
                  <AiOutlineSearch size={20} color="white" />
                </button>
             </div>
             {
              searchData && searchData.length !== 0 ? (
                <div className="absolute top-[44px] left-0 w-full min-h-[30vh] bg-white shadow-md z-[9] rounded-sm p-2">
                  {searchData &&
                    searchData.map((i, index) => {
                      return (
                        <Link to={`/product/${i._id}`} key={index}>
                          <div className="w-full flex items-center p-2 hover:bg-gray-50 cursor-pointer">
                            <img
                              src={`${backend_url}${i.images[0]}`}
                              alt="img"
                              className="w-[40px] h-[40px] mr-[10px] object-cover"
                            />
                            <h1 className="text-sm text-gray-800">{i.name}</h1>
                          </div>
                        </Link>
                      );
                    })}
                </div>
              ) : null
             }
             {/* Small links below search */}
             <div className="flex items-center gap-3 mt-2 text-white/90 text-[12px]">
               <Link to="/products?category=Áo" className="hover:text-white">Áo Thun</Link>
               <Link to="/products?category=Giày" className="hover:text-white">Giày</Link>
               <Link to="/products?category=Quần" className="hover:text-white">Quần</Link>
               <Link to="/products?category=Ốp" className="hover:text-white">Ốp Lưng</Link>
               <Link to="/products?category=Dép" className="hover:text-white">Dép</Link>
               <Link to="/products?category=Túi" className="hover:text-white">Túi Xách</Link>
             </div>
          </div>

          {/* Cart */}
          <div className="w-[20%] flex items-center justify-center">
             <div className="relative cursor-pointer" onClick={() => setOpenCart(true)}>
               <AiOutlineShoppingCart size={32} color="white" />
               <span className="absolute -top-2 -right-3 rounded-[40px] bg-white border-[1px] border-shopee-orange px-[6px] py-[1px] text-shopee-orange font-bold text-[12px] leading-tight text-center min-w-[24px]">
                 {cart && cart.length}
               </span>
             </div>
          </div>
        </div>
      </div>

      {/* Cart and Wishlist popups */}
      {openCart ? <Cart setOpenCart={setOpenCart} /> : null}
      {openWishlist ? <Wishlist setOpenWishlist={setOpenWishlist} /> : null}

      {/* Mobile Header */}
      <div
        className={`${
          active === true ? "shadow-sm fixed top-0 left-0 z-10" : null
        }
            w-full h-[60px] bg-[#fff] z-50 top-0 left-0 shadow-sm 800px:hidden`}
      >
        <div className="w-full flex items-center justify-between">
          <div>
            <BiMenuAltLeft
              size={40}
              className="ml-4"
              onClick={() => setOpen(true)}
            />
          </div>
          <div>
            <Link to="/">
              <img
                src="https://shopo.quomodothemes.website/assets/images/logo.svg"
                alt=""
                className="mt-3 cursor-pointer"
              />
            </Link>
          </div>

          <div>
            <div
              className="relative mr-[20px]"
              onClick={() => setOpenCart(true)}
            >
              <AiOutlineShoppingCart size={30} />
              <span class="absolute right-0 top-0 rounded-full bg-[#3bc177] w-4 h-4 top right p-0 m-0 text-white font-mono text-[12px]  leading-tight text-center">
                {cart && cart.length}
              </span>
            </div>
          </div>
          {/* cart popup */}
          {openCart ? <Cart setOpenCart={setOpenCart} /> : null}

          {/* wishlist popup */}
          {openWishlist ? <Wishlist setOpenWishlist={setOpenWishlist} /> : null}
        </div>
      </div>

      {/*  side bar*/}
      {open ? (
        <div className={`fixed w-full bg-[#0000005f] z-20 h-full top-0 left-0`}>
          <div className="fixed w-[70%] bg-[#fff] h-screen top-0 left-0 z-10 overflow-y-scroll">
            <div className="w-full justify-between flex pr-3">
              <div>
                <div
                  className="relative mr-[15px]"
                  onClick={() => setOpenWishlist(true) || setOpen(false)}
                >
                  <AiOutlineHeart size={30} className="mt-5 ml-3" />
                  <span class="absolute right-0 top-0 rounded-full bg-[#3bc177] w-4 h-4 top right p-0 m-0 text-white font-mono text-[12px]  leading-tight text-center">
                    {wishlist && wishlist.length}
                  </span>
                </div>
              </div>

              <RxCross1
                size={30}
                className="ml-4 mt-5 cursor-pointer"
                onClick={() => setOpen(false)}
              />
            </div>

            {/* Search Bar */}
            <div className="my-8 w-[92%] m-auto h-[40px relative]">
              <input
                type="search"
                placeholder="Tìm kiếm sản phẩm"
              />

              {searchData && (
                <div className="absolute bg-[#fff] z-10 shadow w-full left-0 p-3">
                  {searchData.map((i) => {
                    const d = i.name;

                    const Product_name = d.replace(/\s+/g, "-");
                    return (
                      <Link to={`/product/${Product_name}`}>
                        <div className="flex items-center">
                          <img
                            src={i.image_Url[0].url}
                            alt=""
                            className="w-[50px] mr-2"
                          />
                          <h5>{i.name}</h5>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
            <Navbar active={activeHeading} />
            <div className={`${styles.button} ml-4 !rounded-[4px]`}>
              <Link to={`${isSeller ? "/dashboard" : "/shop-create"}`}>
                <h1 className="text-[#fff] flex items-center">
                  {isSeller ? "Vào bảng điều khiển" : "Trở thành người bán"}{" "}
                  <IoIosArrowForward className="ml-1" />
                </h1>
              </Link>
            </div>
            <br />
            <br />
            <br />

            {/* Mob Login */}
            <div className="flex w-full justify-center">
              {isAuthenticated ? (
                <div>
                  <Link to="/profile">
                    <img
                      src={`${backend_url}${user.avatar}`}
                      alt="Profile img"
                      className="w-[60px] h-[60px] rounded-full border-[3px] border-[#0eae88]"
                    />
                  </Link>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-[18px] pr-[10px] text-[#000000b7]"
                  >
                    Đăng nhập{" "}
                  </Link>
                  <Link to="/sign-up" className="text-[18px] text-[#000000b7]">
                    Đăng ký{" "}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default Header;
