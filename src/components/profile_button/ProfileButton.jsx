import * as React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import * as Avatar from "@radix-ui/react-avatar";
import { useNavigate } from "react-router-dom";
import { FaUser, FaCog, FaSignOutAlt } from "react-icons/fa";

import '@styles/profile_button.css';

const ProfileButton = ({ user, onLogout }) => {
    const navigate = useNavigate();

    const handleAccountSettings = () => {
        navigate('/account-settings');
    };

    return (
        <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
                <button className="profile-trigger" aria-label="User menu">
                    <Avatar.Root className="avatar-root">
                        <Avatar.Fallback className="avatar-fallback">
                            {user.name[0].toUpperCase()}
                        </Avatar.Fallback>
                    </Avatar.Root>
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content className="profile-dropdown" sideOffset={8} align="end">
                    <div className="profile-header">
                        <div className="profile-info">
                            <Avatar.Root className="avatar-root-large">
                                <Avatar.Fallback className="avatar-fallback-large">
                                    {user.name[0].toUpperCase()}
                                </Avatar.Fallback>
                            </Avatar.Root>
                            <div className="profile-details">
                                <span className="profile-name">{user.name}</span>
                                <span className="profile-email">{user.email || 'Email not available'}</span>
                            </div>
                        </div>
                    </div>

                    <DropdownMenu.Separator className="profile-separator" />

                    <DropdownMenu.Item
                        className="profile-menu-item"
                        onClick={handleAccountSettings}
                    >
                        <FaCog className="menu-icon" />
                        Account Settings
                    </DropdownMenu.Item>

                    <DropdownMenu.Separator className="profile-separator" />

                    <DropdownMenu.Item
                        className="profile-menu-item profile-menu-item-danger"
                        onClick={onLogout}
                    >
                        <FaSignOutAlt className="menu-icon" />
                        Sign Out
                    </DropdownMenu.Item>

                    <DropdownMenu.Arrow className="profile-arrow" />
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
};

export default ProfileButton;
