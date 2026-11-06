import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import styles from "../../styles/styles";
import { productData, categoriesData } from "../../static/data";
import {
  AiOutlineHeart,
  AiOutlineSearch,
  AiOutlineShoppingCart,
  AiOutlineShop,
  IoIosArrowDown,
  IoIosArrowForward,
  IoLocationOutline,
  RxCross1,
  BiMenuAltLeft,
} from "../../Assests/phosphorIcons";
import DropDown from "./DropDown";
import Navbar from "./Navbar";
import { useSelector } from "react-redux";
import { backend_url } from "../../server";
import { getMediaUrl } from "../../utils/mediaUrl";
import Cart from "../cart/Cart";
import Wishlist from "../Wishlist/Wishlist";
import { toast } from "react-toastify";

const VIETNAM_PROVINCES = [
  "TP. Hồ Chí Minh",
  "Hà Nội",
  "Đà Nẵng",
  "Hải Phòng",
  "Cần Thơ",
  "An Giang",
  "Bà Rịa - Vũng Tàu",
  "Bắc Giang",
  "Bắc Ninh",
  "Bến Tre",
  "Bình Dương",
  "Bình Định",
  "Bình Thuận",
  "Cà Mau",
  "Đắk Lắk",
  "Đồng Nai",
  "Đồng Tháp",
  "Gia Lai",
  "Hà Giang",
  "Hà Tĩnh",
  "Hải Dương",
  "Hậu Giang",
  "Khánh Hòa",
  "Kiên Giang",
  "Lâm Đồng",
  "Long An",
  "Nam Định",
  "Nghệ An",
  "Ninh Bình",
  "Phú Thọ",
  "Quảng Nam",
  "Quảng Ngãi",
  "Quảng Ninh",
  "Thanh Hóa",
  "Thừa Thiên Huế",
  "Vĩnh Long",
];

const Header = ({ activeHeading }) => {
  const navigate = useNavigate();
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

  // Location selector states
  const [selectedLocation, setSelectedLocation] = useState(() => {
    return localStorage.getItem("shopee_user_location") || "TP. Hồ Chí Minh";
  });
  const [openLocationModal, setOpenLocationModal] = useState(false);
  const [locationSearch, setLocationSearch] = useState("");

  const handleSelectLocation = (loc) => {
    setSelectedLocation(loc);
    localStorage.setItem("shopee_user_location", loc);
    setOpenLocationModal(false);
    toast.info(`Đã chọn địa chỉ giao hàng: ${loc}`, { autoClose: 2000 });
  };

  // Handle search change
  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (!term.trim()) {
      setSearchData(null);
      return;
    }

    // Filter products
    const filteredProducts =
      allProducts &&
      allProducts.filter((product) =>
        product.name.toLowerCase().includes(term.toLowerCase())
      );
    setSearchData(filteredProducts);
  };

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchData(null);
    }
  };

  window.addEventListener("scroll", () => {
    if (window.scrollY > 70) {
      setActive(true);
    } else {
      setActive(false);
    }
  });

  // Helper to handle avatar URLs (object, relative string, absolute URL, null)
  const getUserAvatarUrl = (userObj) => {
    if (!userObj) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    let avatar = userObj.avatar;
    if (!avatar) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    if (typeof avatar === "object" && avatar !== null) {
      avatar = avatar.url || avatar.public_id || "";
    }
    if (typeof avatar === "string" && avatar.trim().length > 0) {
      if (avatar.startsWith("http://") || avatar.startsWith("https://") || avatar.startsWith("data:")) {
        return avatar;
      }
      const cleanPath = avatar.replace(/^\/+/, "");
      return `${backend_url}${cleanPath}`;
    }
    return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
  };

  return (
    <>
      {/* Top Navbar */}
      <div className="bg-shopee-orange w-full hidden 800px:block border-b border-white/10">
        <div className={`${styles.section} flex items-center justify-between h-[36px] text-white text-[13px]`}>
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
            {/* Shopee Location Pill Badge */}
            <div
              onClick={() => setOpenLocationModal(true)}
              className="bg-white/20 hover:bg-white/30 text-white font-medium text-[12px] px-3 py-1 rounded-full flex items-center gap-1.5 cursor-pointer border border-white/30 transition-all shadow-xs group"
              title="Nhấp để thay đổi vị trí 36 tỉnh thành"
            >
              <IoLocationOutline size={15} className="text-white shrink-0 group-hover:scale-110 transition-transform" />
              <span className="truncate max-w-[130px] font-semibold">{selectedLocation}</span>
              <IoIosArrowForward size={12} className="text-white/80 shrink-0" />
            </div>
            <div className="border-l border-white/40 h-[14px]"></div>

            <div className="relative cursor-pointer hover:opacity-80 flex items-center" onClick={() => setOpenWishlist(true)}>
              <AiOutlineHeart size={18} className="mr-1" />
              <span>Yêu thích ({wishlist && wishlist.length})</span>
            </div>
            <div className="border-l border-white/40 h-[14px]"></div>
            <Link to="/faq" className="hover:opacity-80">Hỗ trợ</Link>
            <div className="border-l border-white/40 h-[14px]"></div>
            {isAuthenticated ? (
               <Link to="/profile" className="flex items-center gap-1.5 hover:opacity-80">
                  <img
                    src={getUserAvatarUrl(user)}
                    className="w-[22px] h-[22px] rounded-full object-cover border border-white/40 shadow-xs"
                    alt={user?.name || "Avatar"}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
                    }}
                  />
                  <span className="font-medium truncate max-w-[120px]">{user?.name}</span>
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
        <div className={`${styles.section} flex items-center justify-between pt-4 pb-2 gap-4`}>
          {/* Logo */}
          <Link to="/" className="shrink-0">
             <h1 className="text-white text-4xl font-bold tracking-wider">Shopee</h1>
          </Link>

          {/* Search & Cart Bar Row */}
          <div className="flex-1 max-w-[68%] flex items-start gap-6">
             {/* Search */}
             <div className="flex-1 flex flex-col relative">
                <form onSubmit={handleSearchSubmit} className="flex bg-white rounded-[2px] p-1 shadow-sm">
                   <input
                     type="text"
                     placeholder="Tìm kiếm sản phẩm trên Shopee..."
                     value={searchTerm}
                     onChange={handleSearchChange}
                     onKeyDown={(e) => e.key === "Enter" && handleSearchSubmit(e)}
                     className="flex-1 h-[34px] px-3 outline-none text-black text-sm"
                   />
                   <button
                     type="submit"
                     onClick={handleSearchSubmit}
                     title="Nhấp để tìm kiếm"
                     className="bg-shopee-orange w-[60px] h-[34px] flex items-center justify-center rounded-[2px] hover:bg-[#d73f22] transition-colors cursor-pointer"
                   >
                     <AiOutlineSearch size={20} color="white" />
                   </button>
                </form>
                {
                 searchData && searchData.length !== 0 ? (
                   <div className="absolute top-[44px] left-0 w-full max-h-[60vh] overflow-y-auto bg-white shadow-xl z-[99] rounded-b-md p-2 border border-gray-100 divide-y divide-gray-50">
                     {searchData &&
                       searchData.map((i, index) => {
                         return (
                           <Link
                             to={`/product/${i._id}`}
                             key={index}
                             onClick={() => {
                               setSearchData(null);
                               setSearchTerm("");
                             }}
                             className="block"
                           >
                             <div className="w-full flex items-center p-2 hover:bg-orange-50/60 rounded transition-colors cursor-pointer gap-3">
                               <img
                                 src={getMediaUrl(i.images?.[0])}
                                 alt={i.name}
                                 className="w-10 h-10 object-cover rounded border border-gray-200 shrink-0"
                                 onError={(e) => {
                                   e.target.src = "https://cdn-icons-png.flaticon.com/512/3737/3737372.png";
                                 }}
                               />
                               <div className="flex-1 min-w-0">
                                 <h1 className="text-xs font-semibold text-gray-800 line-clamp-1 hover:text-[#ee4d2d]">
                                   {i.name}
                                 </h1>
                                 <p className="text-[11px] text-[#ee4d2d] font-normal mt-0.5">
                                   {Number(i.discountPrice || i.originalPrice || 0).toLocaleString("vi-VN")} ₫
                                 </p>
                               </div>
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

             {/* Cart Icon Directly Next To Search Bar */}
             <div
               className="relative cursor-pointer shrink-0 pt-1.5 hover:scale-105 transition-transform"
               onClick={() => setOpenCart(true)}
               title="Giỏ hàng"
             >
                <AiOutlineShoppingCart size={34} color="white" />
                <span className="absolute -top-1 -right-2 rounded-full bg-white border border-shopee-orange px-1.5 py-0.5 text-shopee-orange font-normal text-[11px] leading-none text-center min-w-[20px] shadow-sm">
                  {cart && cart.length}
                </span>
             </div>
          </div>

          {/* Right Action: Shop Channel Icon Button */}
          <div className="flex items-center gap-4 shrink-0 pb-3">
             <Link
               to={`${isSeller ? "/dashboard" : "/shop-create"}`}
               className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-3.5 py-2 rounded-[2px] border border-white/30 transition-all shadow-xs group cursor-pointer"
               title={isSeller ? "Vào Kênh Người Bán" : "Trở thành Người bán Shopee"}
             >
               <AiOutlineShop size={22} className="text-white group-hover:scale-110 transition-transform" />
               <div className="hidden 1000px:flex flex-col text-left leading-none">
                 <span className="text-[10px] text-white/80 font-medium">Kênh Shop</span>
                 <span className="text-[12px] font-bold tracking-tight">{isSeller ? "Quản Lý Shop" : "Bán Hàng"}</span>
               </div>
             </Link>
          </div>
        </div>
      </div>

      {/* Location Modal */}
      {openLocationModal && (
        <div className="fixed inset-0 z-[9999] bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-fadeIn text-gray-800">
            {/* Modal Header */}
            <div className="bg-[#ee4d2d] text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IoLocationOutline size={22} />
                <div>
                  <h3 className="font-bold text-base">Chọn Khu Vực Giao Hàng</h3>
                  <p className="text-xs text-white/80">Danh sách 36 Tỉnh/Thành Phố Việt Nam</p>
                </div>
              </div>
              <button
                onClick={() => setOpenLocationModal(false)}
                className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RxCross1 size={20} />
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-3 border-b border-gray-100 bg-gray-50">
              <div className="relative">
                <input
                  type="text"
                  value={locationSearch}
                  onChange={(e) => setLocationSearch(e.target.value)}
                  placeholder="Tìm kiếm tỉnh / thành phố..."
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-[#ee4d2d]"
                />
                <AiOutlineSearch className="absolute left-3 top-2.5 text-gray-400" size={18} />
              </div>
            </div>

            {/* Provinces List Grid */}
            <div className="p-4 max-h-[350px] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {VIETNAM_PROVINCES.filter((item) =>
                  item.toLowerCase().includes(locationSearch.toLowerCase())
                ).map((item) => {
                  const isSelected = item === selectedLocation;
                  return (
                    <button
                      key={item}
                      onClick={() => handleSelectLocation(item)}
                      className={`px-3 py-2 text-xs rounded-lg text-left transition-all cursor-pointer font-medium border flex items-center justify-between ${
                        isSelected
                          ? "bg-orange-50 border-[#ee4d2d] text-[#ee4d2d] font-bold shadow-xs"
                          : "border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300"
                      }`}
                    >
                      <span className="truncate">{item}</span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#ee4d2d] shrink-0 ml-1"></span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-gray-50 border-t border-gray-100 text-center text-xs text-gray-500">
              Vị trí hiện tại: <span className="font-bold text-[#ee4d2d]">{selectedLocation}</span>
            </div>
          </div>
        </div>
      )}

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
              className="ml-4 cursor-pointer"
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

          <div className="flex items-center gap-2 mr-3">
            {/* Mobile Location Badge */}
            <button
              onClick={() => setOpenLocationModal(true)}
              className="bg-[#ee4d2d]/10 text-[#ee4d2d] text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border border-[#ee4d2d]/20"
            >
              <IoLocationOutline size={14} />
              <span className="truncate max-w-[80px]">{selectedLocation}</span>
            </button>

            <div
              className="relative"
              onClick={() => setOpenCart(true)}
            >
              <AiOutlineShoppingCart size={28} />
              <span className="absolute -top-1 -right-1 rounded-full bg-[#ee4d2d] w-4 h-4 text-white font-mono text-[11px] leading-tight text-center">
                {cart && cart.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {open ? (
        <div className={`fixed w-full bg-[#0000005f] z-20 h-full top-0 left-0`}>
          <div className="fixed w-[75%] bg-[#fff] h-screen top-0 left-0 z-10 overflow-y-scroll p-4">
            <div className="w-full justify-between flex items-center pb-4 border-b border-gray-100">
              <div
                className="relative cursor-pointer flex items-center gap-1"
                onClick={() => setOpenWishlist(true) || setOpen(false)}
              >
                <AiOutlineHeart size={26} className="text-gray-700" />
                <span className="bg-[#ee4d2d] text-white text-xs font-bold rounded-full px-1.5 py-0.5">
                  {wishlist && wishlist.length}
                </span>
              </div>

              {/* Mobile Sidebar Location Button */}
              <button
                onClick={() => {
                  setOpen(false);
                  setOpenLocationModal(true);
                }}
                className="bg-orange-50 border border-[#ee4d2d]/30 text-[#ee4d2d] text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1"
              >
                <IoLocationOutline size={16} />
                <span className="truncate max-w-[100px]">{selectedLocation}</span>
                <IoIosArrowForward size={12} />
              </button>

              <RxCross1
                size={26}
                className="cursor-pointer text-gray-500 hover:text-red-500"
                onClick={() => setOpen(false)}
              />
            </div>

            {/* Search Bar */}
            <div className="my-4 w-full relative">
              <input
                type="search"
                placeholder="Tìm kiếm sản phẩm..."
                value={searchTerm}
                onChange={handleSearchChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#ee4d2d]"
              />

              {searchData && searchData.length !== 0 && (
                <div className="absolute bg-[#fff] z-10 shadow-lg border border-gray-100 rounded-lg w-full left-0 p-2 mt-1 max-h-[50vh] overflow-y-auto">
                  {searchData.map((i, index) => {
                    return (
                      <Link to={`/product/${i._id}`} key={index} onClick={() => setOpen(false)}>
                        <div className="flex items-center p-2 hover:bg-gray-50 rounded">
                          <img
                            src={getMediaUrl(i.images?.[0])}
                            alt=""
                            className="w-[40px] h-[40px] object-cover mr-2 rounded"
                          />
                          <h5 className="text-xs text-gray-800 font-medium truncate">{i.name}</h5>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
            <Navbar active={activeHeading} />
            <div className={`${styles.button} ml-0 mt-4 !w-full !rounded-[6px]`}>
              <Link to={`${isSeller ? "/dashboard" : "/shop-create"}`}>
                <h1 className="text-[#fff] flex items-center justify-center text-sm font-medium">
                  {isSeller ? "Vào bảng điều khiển" : "Trở thành người bán"}{" "}
                  <IoIosArrowForward className="ml-1" />
                </h1>
              </Link>
            </div>
            <br />

            {/* Mob Login */}
            <div className="flex w-full justify-center pt-4 border-t border-gray-100">
              {isAuthenticated ? (
                <div>
                  <Link to="/profile" onClick={() => setOpen(false)}>
                    <img
                      src={getUserAvatarUrl(user)}
                      alt={user?.name || "Profile img"}
                      className="w-[50px] h-[50px] rounded-full object-cover border-[2px] border-[#ee4d2d]"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
                      }}
                    />
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-3 text-sm">
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="text-[#ee4d2d] font-semibold"
                  >
                    Đăng nhập
                  </Link>
                  <span className="text-gray-300">|</span>
                  <Link
                    to="/sign-up"
                    onClick={() => setOpen(false)}
                    className="text-gray-700 font-semibold"
                  >
                    Đăng ký
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

export default Header;
