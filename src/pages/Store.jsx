import React from 'react';
import { Outlet } from "react-router-dom";
const Store = () => {
    return (
        <section >
            <Outlet />
        </section>
    );
}

export default Store;