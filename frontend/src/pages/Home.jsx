import { useEffect, useState } from "react";
import API from "../api/axios";

import Navbar from "../components/Navbar";
import StatsBar from "../components/StatsBar";
import OfferBanner from "../components/OfferBanner";
import CategorySection from "../components/CategorySection";
import ProductSection from "../components/ProductSection";
import Footer from "../components/Footer";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] =
    useState("All");

  const [searchTerm, setSearchTerm] =
    useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const { data } = await API.get("/products");

      setProducts(data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    "All",
    ...new Set(
      products.map((product) => product.category)
    ),
  ];

  const filteredProducts = products.filter(
    (product) => {
      const categoryMatch =
        selectedCategory === "All" ||
        product.category === selectedCategory;

      const searchMatch =
        product.name
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        product.description
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

      return categoryMatch && searchMatch;
    }
  );

  const bestSelling = products.slice(0, 8);

  const dairyProducts = products.filter(
    (p) => p.category === "Dairy"
  );

  const fruitsProducts = products.filter(
    (p) => p.category === "Fruits"
  );

  const vegetableProducts = products.filter(
    (p) => p.category === "Vegetables"
  );

  const snacksProducts = products.filter(
    (p) => p.category === "Snacks"
  );

  const beverageProducts = products.filter(
    (p) => p.category === "Beverages"
  );

  return (
    <>
      <Navbar
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        products={products}
      />


      <OfferBanner />

      <StatsBar />

      <CategorySection
        categories={categories}
        selectedCategory={selectedCategory}
        setSelectedCategory={
          setSelectedCategory
        }
      />

      {selectedCategory !== "All" ? (
        <ProductSection
          title={`${selectedCategory}`}
          products={filteredProducts}
          loading={loading}
        />
      ) : (
        <>
          <ProductSection
            title="🔥 Best Selling"
            products={bestSelling}
            loading={loading}
          />

          <ProductSection
            title="🥛 Dairy"
            products={dairyProducts}
            loading={loading}
          />

          <ProductSection
            title="🍎 Fruits"
            products={fruitsProducts}
            loading={loading}
          />

          <ProductSection
            title="🥬 Vegetables"
            products={vegetableProducts}
            loading={loading}
          />

          <ProductSection
            title="🍟 Snacks"
            products={snacksProducts}
            loading={loading}
          />

          <ProductSection
            title="🥤 Beverages"
            products={beverageProducts}
            loading={loading}
          />
        </>
      )}

      <Footer />
    </>
  );
};

export default Home;