import { useEffect, useRef, useState } from "react";
import { productShareUrl, shareProduct } from "../../utils/productShare.js";
import "./ProductShare.css";

export default function ProductShare({ product }) {
  const [result, setResult] = useState("");
  const linkInput = useRef(null);
  const url = productShareUrl(product, window.location.origin);

  useEffect(() => {
    if (result === "manual") {
      linkInput.current.focus();
      linkInput.current.select();
    }
  }, [result]);

  const share = async () => {
    setResult("sharing");
    setResult(await shareProduct(product, url));
  };

  return (
    <div className="product-share">
      <button type="button" className="product-share__button" aria-label={`Share ${product.name}`}
        disabled={result === "sharing"} onClick={share}>
        Share
      </button>
      {result === "copied" && <small role="status">Link copied</small>}
      {result === "manual" && (
        <label>
          Copy this link
          <input ref={linkInput} type="url" readOnly value={url} onFocus={(event) => event.target.select()} />
        </label>
      )}
    </div>
  );
}
