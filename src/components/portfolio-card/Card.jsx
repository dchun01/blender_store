import * as Dialog from "@radix-ui/react-dialog";
import React from "react";
export default function Card({ img, title, description, icon, links }) {
    return (
        <Dialog.Root>
            {/* clickable trigger */}
            <Dialog.Trigger asChild>
                <div
                    className="card"
                    role="button"
                    tabIndex={0}
                    style={{ backgroundImage: `url(${img})` }}
                >
                    <div className="card__overlay">
                        <h3 className="card__title">{title}</h3>
                        <p className="card__desc">{description}</p>
                    </div>
                </div>
            </Dialog.Trigger>

            {/* modal */}
            <Dialog.Portal>
                <Dialog.Overlay className="radix-overlay" />
                <Dialog.Content className="radix-content">
                    <Dialog.Title className="modal__title">
                        {title}
                    </Dialog.Title>
                    {/* 
                    <img src={img} alt={title} style={{ width: '100%', borderRadius: 8, margin: '1rem 0' }} />
                    <p>{description}</p> */}
                    <img src={icon} style={{ width: '22%', margin: '1rem auto', display: 'block', borderRadius: '22%' }} />
                    <div className="card__sub__title">Description</div>
                    <p className="dialog__desc">{description}</p>
                    <hr className="dialog__divider" />
                    <div className="card__sub__title">Links</div>
                    <p className="dialog__desc">{links}</p>
                    <Dialog.Close className="radix-close" aria-label="Close">×</Dialog.Close>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>

    );
}
