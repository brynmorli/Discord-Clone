interface Button {
    text: string;
    onClick?: () => any;
    style?: string;
    loading?: boolean;
}

export default function Button({text, onClick, style, loading}: Button) {
    return (
        <button
            className={"w-full bg-blurple hover:bg-blurple-hover active:bg-blurple-active disabled:bg-blurple-active text-white p-2 rounded"}
            onClick={onClick}
            type={onClick ? 'button' : 'submit'}>
            {loading && <img src="/icons/loading.svg" className="size-6 animate-spin" alt="loading" />}

            {text}
        </button>
    )
}